# SAKHI 2.0 — Verified System Architecture, Implementation & Deployment Guide

> Every component, arrow, and file reference in this document is verified directly against the actual SAKHI 2.0 source code. Components marked **[PLANNED / REQUIRES CREDENTIALS OR HARDWARE]** are explicitly separated from implemented software.

---

## 1. Complete System Architecture Diagram (10 Sections)

```text
================================================================================
  [1] PEOPLE / USER
      Woman wearing Sakhi wearable & using mobile/web app
================================================================================
          |                                           |
          | Press Physical SOS Button                 | Touch / Browser / APK UI
          v                                           v
========================================   =====================================
  [8] HARDWARE (Standalone Wearable)         [2] CLIENT APPLICATION (React/TS)
  Firmware:                                  Entry: src/main.tsx -> src/App.tsx
  hardware/sakhi_esp32_firmware/             Pages: PublicPages, AuthPages,
    sakhi_esp32_firmware.ino                        UserDashboardPages,
                                                    UserOperationsPages,
  +----------------------------+                    AdminPages
  | Physical SOS Button        |             State: src/context/AuthContext.tsx
  | (GPIO 4 -> GND / BOOT 0)   |             API helper: apiUrl()/apiFetch()
  +------------+---------------+             (reads VITE_API_BASE_URL)
               | SOS input                                |
               v                                          | Wrapped inside
  +----------------------------+                          v
  | ESP32 DevKit V1 (MCU)      |             ===================================
  +---+----------+----------+--+               [3] ANDROID NATIVE INTEGRATION
      ^          ^          |                  (Capacitor 7 — Separate from HW)
      | coords   | fall/HR  | cellular AT      • MainActivity.java (BridgeActivity)
      | (UART1)  | (I2C)    | (UART2)          • AndroidManifest.xml (permissions)
  +---+------+ +-+--------+ +--------------+   • capacitor.config.json (com.sakhi.safety)
  | NEO-6M   | | MPU6050  | | SIM800L      |   • Note: MainActivity does NOT
  | GPS Mod. | | +MAX30100| | 2G SIM Mod.  |     run or start ESP32 firmware.
  | (26/27)  | | (21/22)  | | (16/17)      |   ===================================
  +----------+ +----------+ +------+-------+              |
                                   |                      |
       +---------------------------+                      | HTTPS REST +
       |                                                  | Socket.IO +
       | [IMPLEMENTED] Offline Direct SMS                 | Bearer sessionToken
       | (ONLY when Wi-Fi is unavailable)                 | (VITE_API_BASE_URL)
       |                                                  v
       |   [IMPLEMENTED] Wi-Fi HTTPS POST   ====================================
       |   /api/hardware/v1/telemetry       [4] BACKEND API SERVER (Node/Express)
       |   (header: x-device-api-key)       server.ts (port 3000)
       +------------.                       • Helmet, CORS, Rate Limit, CSRF
                    |                       • Socket.IO real-time events
                    |                       • Express REST API routes
                    |                       • Hardware telemetry endpoint
                    |                       • Static dist/ (prod) or Vite (dev)
                    |                       ====================================
                    |                          |             |               |
       +------------+                          |             |               |
       |                                       v             v               v
       |                      ====================  ================  =================
       |                      [5] AUTHENTICATION    [7] SAFETY        [9] EMERGENCY
       |                      • middleware/auth.ts  FEATURES          NOTIFICATION SYS.
       |                        (Bearer session /   • SosHoldButton   • lib/emergency-
       |                        Cookie / Firebase   • SakhiMap          notifier.ts
       |                        ID token check)     • SosVoiceConfig    - Email: Resend /
       |                      • lib/email-otp.ts      Card                SMTP [NEEDS KEY]
       |                        (EMAIL OTP ONLY     • lib/sos-audio.ts  - SMS: Twilio /
       |                        HMAC 6-digit)         (Siren + TTS /      MSG91 [NEEDS KEY]
       |                      • Firebase Google       local clip)       - Honest status:
       |                        Sign-In (popup)                         sent/failed/
       |                      • Firebase Phone Auth                     unconfigured/
       |                        (OPTIONAL & SEPARATE                    simulated
       |                        from email-otp.ts)  ================  =================
       |                      ====================         |                  |
       |                               |                   |                  |
       |                               v                   v                  |
       |                      =======================================         |
       |                      [6] DATA & CLOUD SERVICES (Dual Store)          |
       |                                                                      |
       |                      POSTGRESQL (Authoritative Primary DB)           |
       |                      • src/db/index.ts (pg Pool, SSL/DATABASE_URL)   |
       |                      • src/db/schema.ts (15 relational tables)       |
       |                      • src/db/queries.ts (workspace, SOS, admin)     |
       |                                                                      |
       |                      FIREBASE / FIRESTORE (Auth + Cross-Device Sync) |
       |                      • src/lib/firebase.ts (Client SDK + apiFetch)   |
       |                      • src/lib/firebase-admin.ts (Admin SDK verify)  |
       |                      • src/lib/firestore-sync.ts (voicePrefs &       |
       |                        sosCheckins sync; rules: firestore.rules)     |
       |                      =======================================         |
       |                                                                      |
       +---------------------------------------+------------------------------+
                                               |
                                               | SMS (SIM800L offline fallback
                                               | OR Twilio/MSG91) + Email (Resend/SMTP)
                                               v
================================================================================
  [10] PARENTS / EMERGENCY CONTACTS
       Receive SOS Alert Email / SMS with incident code & Maps coordinate link
       (Note: Only gateway-confirmed HTTP 2xx deliveries are marked "sent".)
================================================================================
```

### Component Status Legend
- **Implemented in Codebase**: React/TS frontend, Capacitor Android shell (`MainActivity.java`, `AndroidManifest.xml`, `capacitor.config.json`), Express + Socket.IO backend (`server.ts`), Bearer + cookie auth (`src/middleware/auth.ts`), Email OTP module (`src/lib/email-otp.ts`), PostgreSQL Drizzle ORM (15 tables), Firebase client/Admin/Firestore sync, emergency notification dispatcher (`src/lib/emergency-notifier.ts`), ESP32 firmware sketch (`sakhi_esp32_firmware.ino`).
- **Requires External Credentials**: Live Email OTP & SOS Email delivery (`RESEND_API_KEY` or `SMTP_*`), live SMS SOS delivery (`TWILIO_*` or `MSG91_*`), optional Firebase Phone Sign-In (enable in Firebase Console).
- **Requires Physical Hardware Testing**: ESP32 DevKit V1 + NEO-6M GPS + SIM800L 2G SIM + Physical SOS button + MPU6050 + MAX30100 + Li-Po power rail.
- **Planned / Optional (Not Yet Implemented)**: Direct SIM800L **2G GPRS HTTP** telemetry streaming to backend when Wi-Fi is unavailable (current firmware sends Wi-Fi HTTPS POST as primary path and SIM800L **direct SMS** as offline fallback).

---

## 2. Database Ownership (PostgreSQL vs. Firebase / Firestore)

| Store | Component Files | Exact Data Stored | Authority / Role |
| --- | --- | --- | --- |
| **PostgreSQL** (Cloud SQL or local Postgres) | `src/db/index.ts`, `src/db/schema.ts`, `src/db/queries.ts` | 15 relational tables: `users`, `user_profiles`, `emergency_contacts`, `devices`, `device_pairings`, `device_telemetry`, `health_readings`, `location_history`, `emergency_incidents`, `emergency_notifications`, `alerts`, `contact_inquiries`, `admin_users`, `audit_logs`, `user_sessions` | **Primary authoritative store** for all accounts, devices, SOS incidents, GPS trails, contact notifications, audit logs, and sessions. |
| **Firebase Auth** | `src/lib/firebase.ts`, `src/lib/firebase-admin.ts` | Google Sign-In identities & optional Phone Sign-In credentials (verified server-side via Admin SDK) | External identity provider synced into PostgreSQL `users`. |
| **Cloud Firestore** | `src/lib/firestore-sync.ts`, `firestore.rules`, `firebase-blueprint.json` | Verified Google users only: `users/{uid}`, `users/{uid}/voicePreferences/default` (TTS toggles, language, text messages), `users/{uid}/sosCheckins/{id}` (compact check-in log) | **Optional cross-device sync** — never stores emergency contacts, sessions, password hashes, or base64 audio recordings (recordings stay strictly in `localStorage`). |

**No duplicate primary ownership:** Emergency contacts, device telemetry, GPS history, notification delivery logs, and admin records live exclusively in PostgreSQL. Firestore handles only voice alert preference sync and lightweight verified-user check-in records, with full error handling via `handleFirestoreError` and graceful local fallback.

---

## 3. Authentication Flows (Strictly Separated)

1. **Email & Password** → `POST /api/auth/register` / `POST /api/auth/login` → bcryptjs hash in PostgreSQL `users` → creates `user_sessions` row → sets cookie (`SameSite=Lax` on local HTTP, `Secure; SameSite=None; Partitioned` on HTTPS) **AND** returns `sessionToken` (`Authorization: Bearer`).
2. **Email OTP** (`src/lib/email-otp.ts` **ONLY**) → `POST /api/auth/email-otp/send` & `/verify` → HMAC-SHA256 signed 6-digit challenge token → delivered via Resend or SMTP. **Not connected to Phone OTP.**
3. **Google Sign-In** → Firebase Auth popup (`signInWithGoogle()`) → ID token verified by `firebase-admin.ts` → synced into PostgreSQL via `POST /api/auth/firebase-sync` → returns `sessionToken`.
4. **Phone OTP (Optional, Separate)** → Firebase Phone Auth (`signInWithPhoneNumber`) → exchanges verified ID token via `POST /api/auth/firebase-sync` (for login) or `POST /api/auth/phone-verify-sync` (for marking `phoneVerified` on an existing account). Not linked to `email-otp.ts` and not required.

---

## 4. Complete ESP32 → Backend → Parents SOS Flow

1. **Input**: User presses the **Physical SOS Button** (`GPIO 4 -> GND`, or `BOOT GPIO 0`), or `MPU6050` detects impact `>= 3.2g`.
2. **Location**: `NEO-6M GPS` (UART1: RX `26`, TX `27`) provides coordinates and satellite count to ESP32 when locked.
3. **Primary Path (Wi-Fi Available)**:
   - ESP32 sends `POST /api/hardware/v1/telemetry` with header `x-device-api-key` and JSON payload (`batteryLevel`, `gsmSignal`, optional `heartRateBpm`, `spo2Percent`, `latitude`, `longitude`, `satellites`, `fallDetected`, `impactG`, `sosPressed`).
   - `server.ts` validates payload with Zod, authenticates device API key hash, stores telemetry/vitals/GPS (with `source: 'hardware_gps'`), and calls `triggerSosIncident()`.
   - `triggerSosIncident()` creates `emergency_incidents` (with `null` coords if GPS fix unavailable — never fake coordinates), queues `emergency_notifications`, and invokes `dispatchQueuedNotifications()` (`src/lib/emergency-notifier.ts`).
   - `emergency-notifier.ts` sends Email (Resend/SMTP) and SMS (Twilio/MSG91) when configured, updating each row with honest status: `sent` (HTTP 2xx confirmed), `failed`, `unconfigured`, or `simulated`.
   - `server.ts` broadcasts `sos:activated` over Socket.IO to the user's app and admin console; the app displays honest delivery counts and plays the configured siren/voice note (`src/lib/sos-audio.ts`).
4. **Offline Fallback Path (Wi-Fi Unavailable)**:
   - ESP32 sends a direct **2G SMS** via `SIM800L` (UART2: RX `16`, TX `17`, `AT+CMGF=1` / `AT+CMGS`) straight to `EMERGENCY_PHONE` with a Google Maps link if GPS is locked.
5. **Network & Delivery Failure Handling**:
   - Unreachable backend or missing gateway keys never mark a notification as `sent`.
   - Hardware prototype uses `client.setInsecure()` for Wi-Fi HTTPS testing — **pin the server root CA certificate for production deployment**.

---

## 5. Android APK Backend Configuration (`VITE_API_BASE_URL`)

> **Important:** Inside an installed Android APK, `localhost` refers to the **Android phone itself**, NOT your computer.

- **Web Development (`localhost:3000`)**: Leave `VITE_API_BASE_URL=""` (empty) so web requests use same-origin `/api/*` and Socket.IO.
- **Local PC Testing from Phone (Same Wi-Fi)**: Find your computer's LAN IP via `ipconfig` (e.g. `192.168.1.25`), allow port `3000` in Windows Firewall, and build with:
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\scripts\build-apk.ps1 -ApiBaseUrl "http://192.168.1.25:3000" -AllowLocalDev
  ```
- **Production / Hosted APK (Works Anywhere on 4G/5G/Wi-Fi)**: Configure your verified HTTPS backend URL first (never hardcode an unverified URL):
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\scripts\build-apk.ps1 -ApiBaseUrl "https://YOUR-VERIFIED-BACKEND-DOMAIN"
  ```
  Or in GitHub Actions, set repository variable `VITE_API_BASE_URL` (or pass `api_base_url` on manual run) and run **Build Android APK**.
- **Manual Android Studio Build**:
  1. Set `VITE_API_BASE_URL` in `.env` (or environment).
  2. Run `npm run build` then `npx cap sync android`.
  3. Open Android Studio (`npx cap open android`), verify **Gradle JDK = jbr-21 / JDK 21** (NOT JDK 26), then click **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
  4. Install `android\app\build\outputs\apk\debug\app-debug.apk`.
- **Note on Google Sign-In in APK**: Email/Password and Email OTP work smoothly across origins via `sessionToken` (`Authorization: Bearer`). Popup-based Google Sign-In can be restricted by some Android WebViews (native Capacitor Google Auth plugin would be needed for native in-app Google sign-in).

---

## 6. Running the Project Locally

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Configure .env (copy from .env.example — fill local PostgreSQL or DATABASE_URL,
#    plus optional RESEND_API_KEY / SMTP_* and TWILIO_* / MSG91_* for real alerts)

# 3. Verify database schema is pushed (PostgreSQL)
npx drizzle-kit push

# 4. Start backend + frontend dev server on port 3000
npm run dev

# 5. Verify health & gateway configuration flags (no secrets exposed)
# Open: http://localhost:3000/api/healthz
```

---

## 7. Hardware Wiring Reference (Verified Against `sakhi_esp32_firmware.ino`)

| Module | ESP32 DevKit V1 Connection | Notes |
| --- | --- | --- |
| **Physical SOS Button** | `GPIO 4` → GND (`INPUT_PULLUP`) | Built-in `BOOT` (`GPIO 0`) also supported |
| **NEO-6M GPS Module** | UART1: `RX=26` (to GPS TX), `TX=27` (to GPS RX) | 9600 baud, outdoors for satellite lock |
| **SIM800L 2G SIM Module** | UART2: `RX=16` (to SIM TX), `TX=17` (to SIM RX) | **3.7V–4.2V @ 2A peak supply** + 1000µF cap; common GND |
| **MPU6050 Motion/Fall** | I2C: `SDA=21`, `SCL=22` (addr `0x68`) | Fall/impact threshold `>= 3.2g` |
| **MAX30100 HR/SpO2** | I2C: `SDA=21`, `SCL=22` (addr `0x57`) | Shared I2C bus with MPU6050 |
| **Li-Po + TP4056 + Boost** | Voltage divider (100k/100k) → `GPIO 35` ADC | Tie all GNDs together |
