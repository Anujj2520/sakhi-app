# SAKHI 2.0 — Your Safety, Your Strength

Full-stack women's safety ecosystem combining a wearable safety band simulator/hardware API, instant SOS dispatch, live GPS tracking, emergency contact alerts, verified safety resources, and an administrator operations console.

## Architecture
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, `@vis.gl/react-google-maps`, `socket.io-client`
- **Backend**: Node.js, Express, Socket.IO, Helmet, Express Rate Limit, Zod validation, `bcryptjs`
- **Database**: Cloud SQL (PostgreSQL) via Drizzle ORM (`src/db/schema.ts`)
- **Authentication**: Firebase Authentication (Google Sign-In & Phone OTP) + server-hashed `HttpOnly` sessions for email/password accounts

## Environment Variables
Configure the variables listed in `.env.example`:
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`
- `VITE_GOOGLE_MAPS_API_KEY`
- Optional SMS/Email notification provider keys (`TWILIO_*`, `MSG91_*`, `SMTP_*`)
- Optional `INITIAL_ADMIN_EMAIL` (defaults to project owner email)

## Core API Endpoints
- `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/firebase-sync` · `POST /api/auth/logout` · `GET /api/auth/me`
- `GET /api/dashboard` · `PATCH /api/profile` · `GET /api/account/export` · `DELETE /api/account`
- `GET/POST /api/contacts` · `PATCH/DELETE /api/contacts/:id` · `POST /api/contacts/:id/test`
- `POST /api/sos/trigger` · `POST /api/sos/:id/location` · `POST /api/sos/:id/cancel` · `GET /api/incidents`
- `GET /api/devices` · `POST /api/devices/pair` · `POST /api/devices/:id/connect` · `POST /api/devices/:id/disconnect` · `POST /api/devices/:id/simulate-event`
- `POST /api/hardware/v1/telemetry` (Authenticated via `X-Device-Code` and `X-Device-Key` headers for physical Sakhi wearables)
- `POST /api/location` · `GET /api/location/history`
- `GET /api/alerts` · `PATCH /api/alerts/:id` · `POST /api/alerts/mark-all-read`
- `GET /api/health` · `POST /api/health/reading`
- `GET /api/admin/overview` · `PATCH /api/admin/incidents/:id` · `PATCH /api/admin/users/:id/status` · `PATCH /api/admin/alerts/:id` · `POST /api/admin/seed-demo`

## Scripts
- `npm run dev` — Starts full-stack Express + Socket.IO + Vite middleware server on port 3000
- `npm run build` — Builds production frontend bundle into `dist/`
- `npm start` — Runs production Express + Socket.IO server serving `dist/`
- `npm run lint` — Runs TypeScript static verification (`tsc --noEmit`)
