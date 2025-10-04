# Project Process Log

This document tracks the major steps, decisions, and rationale for each milestone in the BluArmor Crash Detection project.

---

## Milestone 1: Repo, Infra, Configs, and Core Conventions

**What was done:**
- Set up a pnpm monorepo with `frontend/`, `backend/`, and `common/` workspaces for clear separation of concerns and shared code.
- Added root `.env.example` to document all required environment variables for both frontend and backend.
- Created root `README.md` with setup, build, and run instructions for contributors.
- Added Dockerfiles for both frontend and backend, and a `docker-compose.dev.yml` for local development orchestration.
- Set up GitHub Actions CI skeleton for lint, build, and test to ensure code quality and CI/CD readiness.
- Added `CODEOWNERS`, `CONTRIBUTING.md`, ESLint, Prettier, and TypeScript config for consistent code style and team workflow.
- Created a stub `pricing.md` for map provider cost comparison (to be completed in a later milestone).

**Why:**
- Establishes a strong, consistent foundation for all contributors.
- Ensures reproducible local and CI environments.
- Documents all required secrets and environment variables.
- Prepares for future scaling, testing, and deployment.

---

## Milestone 2: Backend Core (Session Model, Token, Endpoints, Logging, Security)

**What was done:**
- Implemented all required backend endpoints for session lifecycle:
  - `POST /api/session` (create session, generate token, store in Firestore)
  - `GET /api/session/validate` (validate token, check expiry, return metadata)
  - `POST /api/session/:id/end` (end session; server-to-server auth is TODO)
- Built token service using `nanoid(10)` for short, unguessable tokens, mapped to session in Firestore.
- Built Firestore service layer with typed models for sessions and tokens.
- Added rate-limiting middleware to protect the validate endpoint.
- Locked CORS to `ORIGIN_URL` for security.
- Added structured logging with pino and correlation IDs for observability.
- Wired up all middleware and routes in the main Express server.
- Added unit test for token creation and expiry logic.
- Installed all required backend dependencies and type definitions using pnpm.

**Why:**
- Provides a secure, scalable, and observable backend foundation for session tracking.
- Ensures only valid, non-expired tokens can access session data.
- Protects against abuse with rate limiting and CORS.
- Lays groundwork for future milestones (realtime, map, etc.) with robust session and token models.
- Unit tests and logging improve reliability and debuggability.

---

**Next:**
- Add server-to-server auth for `/end` endpoint.
- Add OpenAPI/Postman docs for all endpoints.
- Add Firestore emulator integration tests for full session lifecycle.

---

## Milestone 3: Firestore Schema, Security Rules, Retention, and Polyline Export

**What was done:**
- Defined Firestore schema for sessions, points, and tokens as per requirements.
- Implemented Firestore security rules (`backend/firestore.rules`) to:
  - Disallow client writes to points and sessions; only backend service account can write.
  - Disallow direct reads from Firestore by browser; all reads proxied through backend.
- Added composite index on points (via code and Firestore query orderBy 'ts').
- Added `backend/scripts/cleanupSessions.ts` for scheduled cleanup of expired sessions (can be run by Cloud Scheduler or backend cron).
- Implemented `GET /api/session/:id/polyline` endpoint (`backend/src/routes/polyline.ts`) to return encoded polyline and stats.
- Created polyline encoding/stats service (`backend/src/services/polyline.ts`) using @mapbox/polyline and haversine formula.
- Added Firestore service methods for server-authoritative point writes and retrieval.
- Added unit tests for polyline encoding/decoding and stats math.

**Why:**
- Ensures secure, server-authoritative data model for crash sessions and location points.
- Prevents unauthorized client writes and direct reads, enforcing privacy and integrity.
- Retention and cleanup keep Firestore lean and compliant with data policies.
- Polyline endpoint enables efficient path sharing and analytics for frontend and export.
- Unit tests ensure correctness of encoding and stats logic.

**Next:**
- Run and schedule cleanup script in production.
- Add integration test for Firestore emulator: write points, GET polyline, verify decode.
- Ensure all security rules are deployed to production Firestore.

---

## Milestone 4: Agora Integration, Token Minting, Message Contract, and Server Ingestion

**What was done:**
- Implemented `GET /api/agora/token?sessionId=...` endpoint to mint short-lived Agora tokens for signaling channel `session:<sessionId>` using the official Agora server SDK.
- Created backend service for token minting (`backend/src/services/agora.ts`).
- Added message schema validation (`backend/src/services/messageSchema.ts`) for all server-ingested packets.
- Implemented server-authoritative ingestion endpoint `POST /api/session/:id/points` for batched points, with schema validation and (TODO) bearer auth for primary app.
- Added mock Agora publisher script (`demo/publish-agora-mock.js`) for demo/testing.
- Added unit tests for message schema validation.
- Wired up new routes in the main Express server.

**Why:**
- Ensures only backend can mint Agora tokens, keeping credentials secure.
- Validates all ingested messages for safety and contract compliance.
- Enables reliable, server-authoritative ingestion of location points from the mobile app.
- Provides a mock publisher for integration and E2E testing.

**Next:**
- Add bearer auth to `/api/session/:id/points` endpoint for production.
- Add integration test: use Agora mock to publish messages and verify backend ingestion.
- Add frontend Agora client integration and reconnection/backoff logic.

---

## Milestone 5: Frontend - Token Flow, MapProvider, UI Components

**What was done:**
- Implemented token validation + Agora join flow in `frontend/src/pages/TrackPage.tsx` with buffering and batched POST to backend (every 10 points or 10s), safe unmount flush, and paused state detection (>90s of silence).
- Finalized `MapProvider` abstraction with zero‑touch vendor switching via `VITE_MAP_VENDOR` between Mapbox and Google (`frontend/src/components/MapView/MapProvider.ts`).
- Map implementations:
  - Mapbox: `LiveMarker` with smooth `requestAnimationFrame` animation; `PolylineLayer` idempotently creates/updates GeoJSON source/layer after style load.
  - Google: `GoogleMap.tsx` now animates marker smoothly with `requestAnimationFrame` parity to Mapbox and renders polyline.
- UI components:
  - `SessionBanner.tsx` exposes required ids `session-status` and `session-expiry`, dynamic status (Live/Paused/Ended/Error), countdown, and optional accuracy.
  - `ShareButton.tsx` uses Web Share API with clipboard fallback and ARIA labeling.
- Accessibility: `<main role="main" aria-label="Live location map">` and an ARIA live region (`#statusAnnouncer`) announcing updates at most once per 60s.
- Tests: Unit test for MapProvider vendor switching (`frontend/tests/unit/MapProvider.test.ts`) aligned with the provider implementation.

**Why:**
- Meets the end‑to‑end live tracking UX with accessibility, resilience, and vendor flexibility for map providers.
- Batching reduces network overhead and improves scalability under load.
- Idempotent map layer management prevents visual glitches across re-renders.

**Acceptance criteria met:**
- MAP_VENDOR env flag switches between Mapbox and Google without code changes outside `MapProvider`.
- `/t/:token`, `/ended`, `/health` routes implemented and functional.
- Page handles loading, live, paused, ended, and error states via `SessionBanner` and TrackPage logic.
- Marker animates smoothly on updates for both Mapbox and Google.
- Buffered POST of points implemented (N points or 10s) with safe flush on unmount.
- ARIA live region present with announcements throttled to ≤ once per 60s.

**Next:**
- Add Playwright E2E covering live updates and polyline growth.
- Ensure frontend build/test commands are wired in CI (fix local package manifest issue if any).

---

## Milestone 6: Server‑authoritative persistence, batching, polyline export, and data integrity

**What was done:**
- Implemented server‑authoritative ingestion endpoint `POST /api/session/:id/points` with bearer auth (`requireServerAuth`).
- Normalization + safety: validate payload, coerce numeric fields, dedupe by identical `(ts, lat, lng)` and sort strictly by `ts` before persisting.
- Batched writes: new `backend/src/services/firestoreBatchWriter.ts` writes in batches of ≤500 using Firestore batch; deterministic point doc IDs (`ts_lat_lng`) ensure idempotency and dedupe at DB level.
- Partial failure handling: retries per doc if batch commit fails; endpoint returns HTTP 207 with a `failed[]` list when not fully successful.
- Concurrency safety: transactional `updateSessionLastUpdateAt(sessionId, ts)` only advances `lastUpdateAt`.
- Stats utilities: new `backend/src/services/stats.ts` computes `distanceMeters`, `durationSeconds`, `avgSpeedMps` using Haversine and time diffs.
- Polyline export at scale: updated `backend/src/routes/polyline.ts` to paginate points (1,000/page) to support large datasets; returns encoded polyline and stats.

**Why:**
- Guarantees ordering and integrity regardless of client behavior (duplicates, out‑of‑order, retries).
- Batching maximizes write throughput while respecting Firestore limits.
- Deterministic IDs prevent duplicate documents during network retries.
- Transactional `lastUpdateAt` avoids race conditions between concurrent writers.
- Streaming polyline keeps memory bounded and enables long sessions export.

**Acceptance criteria coverage:**
- `POST /points` persists points in correct time order, deduped; updates `sessions/{id}.lastUpdateAt`.
- `GET /polyline` reconstructs the path and returns stats computed via Haversine/time.
- Edge cases addressed: duplicate points, out‑of‑order timestamps, partial failures with detailed reporting.

**Next:**
- Run integration tests against Firestore emulator to assert ordering and polyline reconstruction end‑to‑end.
- Add CI job to run emulator tests on PRs and publish test artifacts.

---

## Milestone 7: Testing Matrix, Load Profiles, and Performance Optimizations

**Scope:** Build comprehensive test coverage, validate behavior under load/slow networks, and optimize frontend performance and accessibility.

**Planned work:**
- Unit tests
  - Backend: tokens/expiry, polyline, stats, and points batching edge cases.
  - Frontend: MapProvider switching, `SessionBanner`, `LiveMarker`, `PolylineLayer` basic behaviors.
- Integration tests (Firestore emulator + Agora mock)
  - Create session → ingest batched points → verify ordering and `lastUpdateAt` → GET polyline matches.
- E2E (Playwright)
  - Create session, publish 3 messages, open `/t/:token`, assert marker visible and polyline length grows.
  - Long-run test for ~40 points; verify exported polyline reconstructs.
- Load testing
  - Validate endpoint QPS using k6 or artillery, tune `rateLimit` middleware.
  - Report latency percentiles and error rates in artifacts.
- Performance
  - Vite code splitting and route-based splits; lazy-load map SDK after validation.
  - Enable Brotli/Gzip, HTTP/2, and consider CDN for static assets.
  - Reduce initial map style complexity for faster FCP.
- Accessibility
  - Audit main page; ensure ARIA roles/labels, color contrast, and keyboard navigation.

**Why:**
- Ensures reliability and scalability; prevents regressions across critical flows.
- Keeps public endpoints resilient under load and protects via rate limiting.
- Improves mobile performance (especially on slow networks) and accessibility compliance.

**Acceptance targets:**
- Playwright E2E suite green in CI.
- Critical module unit coverage target (≈90%).
- Lighthouse mobile performance score ≥ 80 on CI runs with report attached to PRs.
- Validate endpoint rate-limiting behaves under simulated load without excessive 429s for normal traffic.

**Next:**
- Wire Playwright and Lighthouse to CI, publish reports per PR.
- Add k6/artillery scenarios and include results in CI summary.