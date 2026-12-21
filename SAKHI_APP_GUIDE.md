# SAKHI 2.0 — Complete App, Database, Android APK & Hardware Guide

## 1. Architecture Overview
- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Vite 8 (responsive web app + Capacitor Android APK shell).
- **Backend**: Node.js + Express + Socket.IO (`server.ts`) on port 3000 with rate limiting, Helmet security headers, CSRF checks, and Capacitor CORS support.
- **Dual Database Strategy**:
  1. **PostgreSQL (Cloud SQL / local Postgres)** — Core relational storage (15 tables via Drizzle ORM): `users`, `user_profiles`, `emergency_contacts`, `devices`, `device_pairings`, `device_telemetry`, `health_readings`, `location_history`, `emergency_incidents`, `emergency_notifications`, `alerts`, `contact_inquiries`, `admin_users`, `audit_logs`, `user_sessions`.
  2. **Firebase (Auth + Firestore)** — Google Sign-In, optional Phone OTP (enable in Firebase Console), and real-time cross-device sync for SOS alert voice note preferences & check-in logs (`users/{uid}`, `users/{uid}/voicePreferences/default`, `users/{uid}/sosCheckins/{id}`), protected by deployed `firestore.rules`.

## 2. App Screens & Features
- **Public**: Home, How It Works, Features, Sakhi Device specs, Safety Resources, Contact inquiry form.
- **Authentication**: Email/Password signup & login, Google Sign-In, Email OTP (Resend/SMTP), Firebase Phone OTP.
- **User Console**:
  - **Dashboard**: One-tap hold-to-trigger SOS button, live battery/signal/HR summary, recent incidents.
  - **SOS Page**: Activate/cancel live SOS, instant bilingual (Hindi + English) siren + spoken alert voice note (or local 10s recorded clip).
  - **Live Tracking**: Tactical coordinate grid, location trail, external Google Maps link.
  - **Sakhi Wearable**: Pair simulator or physical ESP32 wearable, generate one-time `x-device-api-key`, simulate SOS/low battery/abnormal HR/disconnect.
  - **Emergency Contacts, Alerts, Health Vitals (HR/SpO2), Incident History, Settings (profile, export, delete account)**.
- **Admin Console** (`/admin`): Incident oversight, user status controls, contact inquiry triage (RBAC protected).

## 3. Building the Android APK (Capacitor)
1. Push/pull this project into VS Code and run `npm install`.
2. Set `VITE_API_BASE_URL` in `.env` to your hosted backend URL:
   ```env
   VITE_API_BASE_URL="https://ais-pre-3gkz7rqfoufvtvkehn7u4u-935341980298.asia-southeast1.run.app"
   ```
3. Build the optimized web bundle & sync Android project:
   ```bash
   npm run build
   npx cap sync android
   ```
4. Open Android Studio:
   ```bash
   npx cap open android
   ```
5. Inside Android Studio, wait for Gradle sync, then click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
6. Install the generated `app-debug.apk` onto your Android phone.

### Android Permissions to Add in `android/app/src/main/AndroidManifest.xml`
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
```

## 4. Sakhi Hardware Wiring (ESP32 DevKit V1)
| Module | Module Pin | ESP32 DevKit V1 Pin | Notes |
| --- | --- | --- | --- |
| **SIM800L** | TX / RX | GPIO 16 (RX2) / GPIO 17 (TX2) | **Power 3.7V–4.2V @ 2A peak** directly from Li-Po/buck-boost + 1000µF cap! |
| **NEO-6M GPS** | TX / RX | GPIO 26 (RX1) / GPIO 27 (TX1) | 3.3V–5V; outdoors for fast satellite lock |
| **MPU6050** | SDA / SCL | GPIO 21 / GPIO 22 | Shared I2C bus (addr `0x68`), 3.3V |
| **MAX30100** | SDA / SCL | GPIO 21 / GPIO 22 | Shared I2C bus (addr `0x57`), 3.3V |
| **SOS Button** | Pin 1 / Pin 2 | GPIO 4 / GND | Internal pull-up enabled (or use built-in `BOOT` GPIO 0) |
| **Battery Monitor** | 100kΩ / 100kΩ divider | GPIO 35 (ADC) | Reads Li-Po 3.3V–4.2V as 0–100% |
| **TP4056 + Boost** | B+ / B- / OUT+ (5V) | Li-Po / ESP32 VIN | Tie ALL module GNDs together (common ground) |

## 5. Hardware Telemetry API (`POST /api/hardware/v1/telemetry`)
- **Header**: `x-device-api-key: <KEY_FROM_WEARABLE_PAGE>`
- **Header**: `Content-Type: application/json`
- **Body**:
```json
{
  "batteryLevel": 86,
  "gsmSignal": 4,
  "heartRateBpm": 78,
  "spo2Percent": 98,
  "latitude": 28.6139,
  "longitude": 77.2090,
  "satellites": 7,
  "fallDetected": false,
  "impactG": 1.05,
  "sosPressed": false
}
```
- When `sosPressed: true` **or** `fallDetected: true`, the backend immediately:
  1. Creates an active `emergency_incidents` record in PostgreSQL.
  2. Logs a GPS emergency track point & alert.
  3. Broadcasts `sos:activated` over Socket.IO so the app/APK plays the **alert voice note** right away.
  4. If Wi-Fi is unavailable, the ESP32 firmware automatically sends an SMS with a Google Maps coordinate link via **SIM800L**.

Firmware source file: `/hardware/sakhi_esp32_firmware/sakhi_esp32_firmware.ino`
