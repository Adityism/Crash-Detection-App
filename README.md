# BluArmor Crash Detection Monorepo

End‑to‑end system for secure session‑based live tracking with Google Maps, Agora RTM, and Firestore.

## Table of contents
- Overview
- Architecture
- Environments & secrets
- Local development
- API reference
- Frontend app flow
- Data model & rules
- Testing & CI
- Load, performance & accessibility
- Deployment notes

## Overview
The system creates short‑lived “tracking sessions” that a primary app starts for a victim/device. A public token lets viewers open a lightweight web page to see live location. The mobile device (or primary app) streams points via Agora RTM; the web app buffers and persists them to Firestore through a server‑authoritative endpoint. A polyline export API returns the encoded path and stats.

## Architecture
- Monorepo: `frontend/` (Vite + React), `backend/` (Express + Firebase Admin), `common/` (shared types)
- Storage: Firestore (sessions, tokens, points)
- Realtime: Agora RTM channel `session:<sessionId>`
- Maps: Google Maps (default)
- Security: server‑only writes, CORS locked, rate limiting on public validate

## Environments & secrets
Copy `ENV.EXAMPLE.txt` to root `.env` and to `frontend/.env.local` as needed.

Backend (server‑only)
- FIRESTORE_PROJECT_ID
- FIRESTORE_CLIENT_EMAIL
- FIRESTORE_PRIVATE_KEY (escape newlines as `\n`)
- FIRESTORE_EMULATOR_HOST (local only)
- AGORA_APP_ID
- AGORA_APP_CERT
- API_SECRET (optional s2s alternative to ingestToken)
- ORIGIN_URL (e.g., http://localhost:5173)
- COMMIT_SHA

Frontend (Vite)
- VITE_MAP_VENDOR=google
- VITE_GOOGLE_MAPS_API_KEY
- VITE_API_BASE=http://localhost:8080/api

## Local development
Prereqs: Node 20+, pnpm, Firebase or gcloud emulator (optional).

Install & build
```
pnpm install
pnpm build
```

Run Firestore emulator (recommended)
```
# choose a free port (example 8081)
firebase emulators:start --only firestore --port 8081
# or
gcloud beta emulators firestore start --host-port=localhost:8081
```

Start backend (terminal 2)
```
export FIRESTORE_EMULATOR_HOST=localhost:8081
export FIRESTORE_PROJECT_ID=demo-bluarmor
export ORIGIN_URL=http://localhost:5173
export API_SECRET=local-secret-123
export COMMIT_SHA=dev
pnpm --filter backend dev
```

Start frontend (terminal 3)
```
# set in frontend/.env.local or export here
pnpm --filter frontend dev
# open http://localhost:5173
```

Docker (dev)
```
docker-compose -f docker-compose.dev.yml up
```

## API reference
OpenAPI spec: `backend/openapi.yaml`

Health
- GET `/healthz` → `{ ok: true, commitSha }`

Session lifecycle
- POST `/api/session` body `{ victimId, ttlMinutes, label? }`
  - → `{ sessionId, token, ingestToken, publicUrl, expiresAt }`
- GET `/api/session/validate?token=...`
  - → `{ sessionId, expiresAt, status, mapVendor }` (401 if invalid/expired)
- POST `/api/session/:id/end` (server‑to‑server)
  - → `{ ok: true }`

Ingestion & export
- POST `/api/session/:id/points` (server‑authoritative)
  - Auth: `Authorization: Bearer <ingestToken>` OR `Bearer <API_SECRET>`
  - Body: `{ points: Array<{ lat, lng, ts, accuracy?, speed?, heading? }>} `
  - Dedupe by `(ts,lat,lng)`, sort by `ts`, batched (<=500), transactional `lastUpdateAt` update
  - → `200 { ok: true }` or `207 { written, failed: [...] }`
- GET `/api/session/:id/polyline`
  - Streams points, returns `{ polyline, pointsCount, distanceMeters, durationSeconds, avgSpeedMps }`

## Frontend app flow
Route `/t/:token`
1. Validate token via `GET /api/session/validate`.
2. Lazy‑load Google Maps.
3. Request Agora token and `join('session:<sessionId>')`.
4. On RTM messages, buffer points and POST to server every 10 points or 10s.
5. Smooth marker animation via `requestAnimationFrame` and polyline update.
6. Accessibility: `<main role="main" aria-label="Live location map">`, aria‑live region announces updates ≤ once/60s.
7. Banner shows status (Live/Paused/Ended/Error) and expiry; paused if >90s no updates.

Share
- Web Share API; clipboard fallback.

## Data model & rules
Firestore collections
- `sessions/{sessionId}`: `{ createdAt, expiresAt, victimIdHash, status, lastUpdateAt?, label?, ingestToken }`
- `sessions/{sessionId}/points/{ts_lat_lng}`: `{ lat, lng, ts, accuracy?, speed?, heading? }`
- `tokens/{token}`: `{ sessionId, expiresAt }`

Rules (sketch)
- No client writes; only backend service account writes.
- No direct reads from browser; all reads through backend.

Indexes
- See `backend/firestore.indexes.json` (ts ascending on points).

## Testing & CI
Unit tests
- Backend: tokens, message schema, polyline encoding, stats.
- Frontend: MapProvider switching (Google default).

Integration
- Session create → ingest (batched) → polyline reconstruction.

E2E (Playwright)
- `tests/playwright/e2e.spec.ts` seeds a session via API, ingests 3 points, opens `/t/:token` and asserts presence of key UI and growth.

Load & performance
- k6: `loadtest/validate.k6.js` for validate endpoint; set thresholds in CI.
- Lighthouse CI: url‑driven audits; target mobile score ≥ 80.

CI
- GitHub Actions: unit/build, Playwright (manual trigger), Lighthouse (manual), k6 (manual). Set repo secrets `E2E_TOKEN` (optional), `LHCI_URL`, `API_BASE`.

## Deployment notes
- Backend is stateless; use containerized deployment.
- Configure FIRESTORE_* with service account; do not expose secrets to frontend.
- Set CORS `ORIGIN_URL` to your web app domain.
- Rotate Agora certs and keep tokens short‑lived.

## FAQs
Q: Map provider?
- Google Maps (default). `VITE_MAP_VENDOR=google` enforced. Mapbox code exists but is not used.

Q: How does data get from the device?
- Device publishes JSON messages to Agora RTM channel `session:<sessionId>` or POSTs directly to `/api/session/:id/points` with an ingest token. The web app subscribes to Agora for live rendering and also buffers/persists to backend periodically.

Q: How are duplicates prevented?
- Server dedupes by deterministic point document IDs built from `(ts,lat,lng)` and sorts by `ts` before batch writes.
