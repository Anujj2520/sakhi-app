/*
 * SAKHI 2.0 — Production ESP32 Wearable Firmware
 * Hardware Stack:
 *   1. ESP32 DevKit V1 (30/38 pin)
 *   2. SIM800L GSM/GPRS Module (UART2: RX2=16, TX2=17, RST=5)
 *   3. NEO-6M GPS Module (UART1: RX=26, TX=27)
 *   4. MPU6050 Motion / Fall Sensor (I2C: SDA=21, SCL=22, addr 0x68)
 *   5. MAX30100 Heart Rate & SpO2 Sensor (I2C: SDA=21, SCL=22, addr 0x57)
 *   6. Li-Po Battery (3.7V) + TP4056 Charging Module + MT3608/Buck-Boost Module
 *      (Battery voltage divider 100k/100k -> GPIO 35 ADC)
 *   7. SOS Push Button (GPIO 4 -> GND, or built-in BOOT button GPIO 0)
 *
 * POWER SAFETY WARNING:
 *   - SIM800L requires 3.7V–4.2V capable of 2A peak bursts!
 *   - Power SIM800L directly from Li-Po/buck-boost output (with a 1000uF cap across VCC/GND),
 *     NOT from the ESP32 3.3V pin.
 *   - Power ESP32 via VIN/5V from boost module (5V) and tie ALL grounds together (common GND).
 *   - Use a 10k/20k voltage divider on SIM800L TX -> ESP32 RX2 if needed (SIM800L logic is 2.8V).
 *
 * Required Arduino Libraries (Library Manager):
 *   - TinyGPSPlus (by Mikal Hart)
 *   - Adafruit MPU6050 + Adafruit Unified Sensor
 *   - MAX30100lib (by OXullo Intersecans)
 */

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <TinyGPSPlus.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include "MAX30100_PulseOximeter.h"

// ================= USER CONFIGURATION =================
const char* WIFI_SSID         = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD     = "YOUR_WIFI_PASSWORD";

// Hosted SAKHI 2.0 server (or http://<PC_LOCAL_IP>:3000/api/hardware/v1/telemetry for local VS Code)
const char* TELEMETRY_URL     = "https://ais-pre-3gkz7rqfoufvtvkehn7u4u-935341980298.asia-southeast1.run.app/api/hardware/v1/telemetry";
const char* DEVICE_API_KEY    = "PASTE_YOUR_DEVICE_API_KEY_HERE";

// Fallback emergency SMS number (E.164 format) used by SIM800L when Wi-Fi is offline
const char* EMERGENCY_PHONE   = "+919876543210";

// ================= PIN DEFINITIONS ====================
#define SOS_BUTTON_PIN   4     // External push button to GND (use 0 for built-in BOOT button)
#define STATUS_LED_PIN   2     // Built-in LED
#define BATTERY_ADC_PIN  35    // Midpoint of 100k + 100k voltage divider from Li-Po (+)

// I2C shared bus (MPU6050 + MAX30100)
#define I2C_SDA_PIN      21
#define I2C_SCL_PIN      22

// UART1 — NEO-6M GPS
#define GPS_RX_PIN       26    // Connect to NEO-6M TX
#define GPS_TX_PIN       27    // Connect to NEO-6M RX

// UART2 — SIM800L GSM/GPRS
#define SIM_RX_PIN       16    // Connect to SIM800L TX
#define SIM_TX_PIN       17    // Connect to SIM800L RX (via voltage divider if desired)

// ================= THRESHOLDS & TIMING ================
#define HEARTBEAT_INTERVAL_MS    25000   // Send telemetry every 25s
#define FALL_IMPACT_G_THRESHOLD  3.2     // Acceleration magnitude in g indicating sudden fall/impact
#define SOS_DEBOUNCE_MS          60
#define SOS_COOLDOWN_MS          10000

// ================= OBJECTS ============================
HardwareSerial GPSSerial(1);
HardwareSerial SIMSerial(2);
TinyGPSPlus gps;
Adafruit_MPU6050 mpu;
PulseOximeter pox;

bool mpuReady = false;
bool poxReady = false;
bool lastButtonState = HIGH;

float lastHeartRateBpm = 0;
uint8_t lastSpo2 = 0;
float lastImpactG = 1.0;

unsigned long lastHeartbeatMs = 0;
unsigned long lastSosSentMs = 0;
unsigned long lastPoxReadMs = 0;

// ================= HELPER FUNCTIONS ===================
int readBatteryPercent() {
  int raw = analogRead(BATTERY_ADC_PIN);
  // 12-bit ADC (0-4095), 3.3V ref, 1:1 divider (x2)
  float voltage = (raw / 4095.0f) * 3.3f * 2.0f;
  // Li-Po range: 3.3V (0%) to 4.2V (100%)
  int pct = (int)((voltage - 3.3f) / (4.2f - 3.3f) * 100.0f);
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  return pct;
}

int readGsmSignalBars() {
  SIMSerial.println("AT+CSQ");
  delay(250);
  String resp = "";
  while (SIMSerial.available()) {
    resp += (char)SIMSerial.read();
  }
  int idx = resp.indexOf("+CSQ:");
  if (idx < 0) return 0;
  int rssi = resp.substring(idx + 5).toInt();
  if (rssi == 99 || rssi <= 0) return 0;
  if (rssi < 7) return 1;
  if (rssi < 12) return 2;
  if (rssi < 18) return 3;
  if (rssi < 24) return 4;
  return 5;
}

void sendSim800lSms(const String& message) {
  Serial.println("[SIM800L] Sending emergency SMS...");
  SIMSerial.println("AT+CMGF=1");
  delay(300);
  SIMSerial.print("AT+CMGS=\"");
  SIMSerial.print(EMERGENCY_PHONE);
  SIMSerial.println("\"");
  delay(300);
  SIMSerial.print(message);
  delay(200);
  SIMSerial.write(26); // CTRL+Z
  delay(3000);
  Serial.println("[SIM800L] SMS command dispatched.");
}

bool checkFallDetection() {
  if (!mpuReady) return false;
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  float axG = a.acceleration.x / 9.80665f;
  float ayG = a.acceleration.y / 9.80665f;
  float azG = a.acceleration.z / 9.80665f;
  float magG = sqrt(axG * axG + ayG * ayG + azG * azG);
  lastImpactG = magG;
  return magG >= FALL_IMPACT_G_THRESHOLD;
}

bool postTelemetry(bool sosPressed, bool fallDetected) {
  int battery = readBatteryPercent();
  int gsmBars = readGsmSignalBars();

  bool hasGps = gps.location.isValid();
  double lat = hasGps ? gps.location.lat() : 0.0;
  double lng = hasGps ? gps.location.lng() : 0.0;
  int sats = gps.satellites.isValid() ? (int)gps.satellites.value() : 0;

  String json = "{";
  json += "\"batteryLevel\":" + String(battery);
  json += ",\"gsmSignal\":" + String(gsmBars);
  if (lastHeartRateBpm >= 30 && lastHeartRateBpm <= 220) {
    json += ",\"heartRateBpm\":" + String((int)lastHeartRateBpm);
  }
  if (lastSpo2 >= 50 && lastSpo2 <= 100) {
    json += ",\"spo2Percent\":" + String((int)lastSpo2);
  }
  if (hasGps) {
    json += ",\"latitude\":" + String(lat, 6);
    json += ",\"longitude\":" + String(lng, 6);
    json += ",\"satellites\":" + String(sats);
  }
  if (fallDetected) {
    json += ",\"fallDetected\":true";
    json += ",\"impactG\":" + String(lastImpactG, 2);
  }
  if (sosPressed) {
    json += ",\"sosPressed\":true";
  }
  json += "}";

  // 1) Primary path: HTTPS POST over Wi-Fi
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // Prototype testing only; pin server root CA for production

    HTTPClient http;
    http.begin(client, TELEMETRY_URL);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-device-api-key", DEVICE_API_KEY);
    int code = http.POST(json);
    Serial.printf("[HTTP] Telemetry POST -> %d | payload=%s\n", code, json.c_str());
    http.end();
    if (code >= 200 && code < 300) return true;
  }

  // 2) Offline emergency fallback: SIM800L SMS with GPS link
  if (sosPressed || fallDetected) {
    String sms = fallDetected
      ? "SAKHI 2.0 FALL ALERT! Sudden impact detected."
      : "SAKHI 2.0 SOS ALERT! Immediate help needed.";
    if (hasGps) {
      sms += " Map: https://maps.google.com/?q=" + String(lat, 6) + "," + String(lng, 6);
    }
    sms += " Batt: " + String(battery) + "%";
    sendSim800lSms(sms);
  }
  return false;
}

void setup() {
  Serial.begin(115200);
  pinMode(SOS_BUTTON_PIN, INPUT_PULLUP);
  pinMode(STATUS_LED_PIN, OUTPUT);
  analogReadResolution(12);

  // I2C sensors (MPU6050 + MAX30100)
  Wire.begin(I2C_SDA_PIN, I2C_SCL_PIN);
  if (mpu.begin()) {
    mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
    mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
    mpuReady = true;
    Serial.println("[MPU6050] Initialized.");
  } else {
    Serial.println("[MPU6050] Not detected — check SDA/SCL wiring.");
  }

  if (pox.begin()) {
    pox.setIRLedCurrent(MAX30100_LED_CURR_7_6MA);
    poxReady = true;
    Serial.println("[MAX30100] Initialized.");
  } else {
    Serial.println("[MAX30100] Not detected — check SDA/SCL & pull-ups.");
  }

  // UART peripherals
  GPSSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  SIMSerial.begin(9600, SERIAL_8N1, SIM_RX_PIN, SIM_TX_PIN);
  delay(1000);
  SIMSerial.println("AT");

  // Wi-Fi
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("[WiFi] Connecting");
  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 12000) {
    delay(400);
    Serial.print(".");
  }
  Serial.println(WiFi.status() == WL_CONNECTED ? "\n[WiFi] Connected!" : "\n[WiFi] Offline — SIM800L SMS fallback active.");

  postTelemetry(false, false);
}

void loop() {
  // Continuously feed GPS parser
  while (GPSSerial.available() > 0) {
    gps.encode(GPSSerial.read());
  }

  // Continuously update MAX30100 pulse oximeter
  if (poxReady) {
    pox.update();
    if (millis() - lastPoxReadMs > 1000) {
      lastPoxReadMs = millis();
      float hr = pox.getHeartRate();
      uint8_t sp = pox.getSpO2();
      if (hr > 30 && hr < 220) lastHeartRateBpm = hr;
      if (sp >= 50 && sp <= 100) lastSpo2 = sp;
    }
  }

  // Physical SOS button check (active LOW)
  bool btn = digitalRead(SOS_BUTTON_PIN);
  if (lastButtonState == HIGH && btn == LOW && (millis() - lastSosSentMs > SOS_COOLDOWN_MS)) {
    delay(SOS_DEBOUNCE_MS);
    if (digitalRead(SOS_BUTTON_PIN) == LOW) {
      lastSosSentMs = millis();
      digitalWrite(STATUS_LED_PIN, HIGH);
      Serial.println("[SOS] Button pressed!");
      postTelemetry(true, false);
      delay(1200);
      digitalWrite(STATUS_LED_PIN, LOW);
    }
  }
  lastButtonState = btn;

  // Automatic MPU6050 fall/impact detection
  if ((millis() - lastSosSentMs > SOS_COOLDOWN_MS) && checkFallDetection()) {
    lastSosSentMs = millis();
    digitalWrite(STATUS_LED_PIN, HIGH);
    Serial.printf("[MPU6050] Fall/Impact detected (%.2fg)!\n", lastImpactG);
    postTelemetry(false, true);
    delay(1200);
    digitalWrite(STATUS_LED_PIN, LOW);
  }

  // Periodic heartbeat telemetry
  if (millis() - lastHeartbeatMs > HEARTBEAT_INTERVAL_MS) {
    lastHeartbeatMs = millis();
    postTelemetry(false, false);
  }
}
