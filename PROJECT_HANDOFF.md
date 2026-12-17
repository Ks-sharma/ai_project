# CivicLens Project Handoff

This document is the working handoff for another developer or AI agent. It describes the current backend and frontend, how they connect, what is implemented, how to run the local project, and which areas still need backend work. It is based on the source files currently present in the workspace; check the code before treating this document as newer than the code.

## 1. Project locations and purpose

- Backend project open in PyCharm: `/Users/sharma/PycharmProjects/ai_project2`
- Frontend project: `/Users/sharma/PycharmProjects/ai-project/frontend`
- Frontend is a React 19 + Vite application. Backend is FastAPI with Supabase, Redis, and SMTP integrations.
- CivicLens has two account types: citizens and government employees. Citizen authentication is managed with Supabase Auth. Government accounts are provisioned by an administrator and authenticated by the backend.
- Local frontend API configuration is `frontend/.env.local` and currently points `VITE_API_BASE_URL` to `http://127.0.0.1:8000`.
- This handoff was prepared from the backend project and is stored at the root of this combined repository. No application source code was changed to create it.

## 2. Architecture and extension pattern

The backend follows a feature-by-layer pattern:

| Folder | Responsibility |
| --- | --- |
| `controllers/` | FastAPI route definitions, request handling, auth dependencies, HTTP errors |
| `models/` | Pydantic request/response schemas and verified identity types |
| `services/` | Feature rules and coordination between controllers and repositories |
| `repositories/` | Supabase, Redis, and storage access |
| `core/` | Environment settings, authentication dependencies, security helpers, Supabase client, email |
| `scripts/` | Trusted operator commands such as government account provisioning |
| `supabase/` | SQL schema and storage migrations |

For a new backend feature, add one appropriately named file per relevant layer, keep database calls in the repository, keep business rules in the service, and register the controller router in `main.py`. Use the existing `require_user_type(...)` dependency and the verified `CurrentUser` identity for protected resources. Do not accept a citizen ID or role from the browser as proof of identity.

## 3. Backend file map

### App and shared core

- `main.py` — creates the FastAPI app, configures CORS, and registers auth, issue, and citizen-settings routers.
- `core/config.py` — loads settings from the backend-root `.env`; includes Supabase, JWT, Redis, OTP, CORS, and SMTP options.
- `core/auth_dependencies.py` — verifies bearer tokens and enforces user type for protected routes.
- `core/security.py` — shared password/JWT security helpers.
- `core/email.py` — sends OTP mail through configured SMTP.
- `core/supabase.py` — creates a cached, server-only Supabase service-role client.

### Controllers

- `controllers/citizen_auth_controller.py` — citizen signup, password login, OTP verification.
- `controllers/government_auth_controller.py` — government employee login.
- `controllers/frontend_auth_controller.py` — compatibility routes used by the current React login/register screens.
- `controllers/session_controller.py` — authenticated session identity endpoint.
- `controllers/issues_controller.py` — citizen issue submission, list, and detail endpoints.
- `controllers/citizen_settings_controller.py` — citizen settings load, save, and reset endpoints.

### Models

- `models/auth_response.py` — stable auth response types.
- `models/citizen_auth_model.py`, `models/government_auth_model.py`, `models/frontend_auth_model.py` — auth input contracts.
- `models/principal.py` — normalized current-user identity and user-type definition.
- `models/issue_model.py` — issue, location, photo, and response schemas.
- `models/citizen_settings_model.py` — validated language, notification, accessibility, and theme settings.

### Services and repositories

- `services/citizen_auth_service.py` and `repositories/citizen_auth_repository.py` — Supabase citizen registration/login and OTP flow.
- `services/government_auth_service.py` and `repositories/government_user_repository.py` — provisioned government-user login and active-roster lookup.
- `services/identity_service.py` — resolves citizen Supabase tokens and government API JWTs into `CurrentUser`.
- `repositories/otp_repository.py` — Redis OTP challenge and rate-limit data.
- `services/issue_service.py` and `repositories/issue_repository.py` — issue validation, idempotency, Supabase row access, and evidence storage.
- `services/citizen_settings_service.py` and `repositories/citizen_settings_repository.py` — settings defaults, validation/persistence coordination, and per-citizen data access.

### SQL and operator files

- `supabase/government_users.sql` — government employee table.
- `supabase/002_citizen_issues.sql` — citizen issues schema and private evidence bucket setup.
- `supabase/003_citizen_settings.sql` — citizen settings table and service-role-only access.
- `scripts/provision_government_user.py` — creates or provisions government users without storing plaintext passwords.
- `test_main.http` — manual HTTP request examples.
- `ARCHITECTURE.md`, `AUTH_SETUP.md`, `ISSUE_REPORTING_SETUP.md`, `CITIZEN_SETTINGS_SETUP.md` — feature-specific setup and design notes.

## 4. Authentication that is implemented

### Citizen

1. Citizen signup uses email/password and a full name through Supabase Auth. Supabase email confirmation behavior depends on the Supabase project configuration.
2. Citizen password login starts the OTP flow. The backend sends a one-time code to the citizen by SMTP and stores the challenge, expiry, and attempt state in Redis. OTP values are hashed before Redis storage; successful verification consumes the challenge.
3. OTP sending is rate-limited using Redis.
4. OTP verification returns the citizen Supabase session tokens, including the access token used by protected frontend requests.

### Government employee

1. There is no public government signup flow. A trusted operator provisions the employee ID, name, bcrypt password hash, and active status in Supabase.
2. Government login uses employee ID and password only. It does not use email or OTP.
3. Successful login returns a backend-signed JWT. Protected API calls re-check government identity/status against the active employee roster.
4. Government JWTs are backend API tokens, not Supabase Auth sessions. Do not pass them to Supabase as citizen credentials. A government refresh-token flow is not implemented.

### Auth routes

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Frontend-compatible citizen signup |
| `POST` | `/auth/login` | Frontend-compatible role-dispatched login: citizen or government |
| `POST` | `/auth/verify-otp` | Frontend-compatible citizen OTP verification |
| `POST` | `/auth/citizens/signup` | Explicit citizen signup route |
| `POST` | `/auth/citizens/login` | Explicit citizen password + OTP challenge route |
| `POST` | `/auth/citizens/verify-otp` | Explicit citizen OTP verification route |
| `POST` | `/auth/government/login` | Explicit employee ID/password login route |
| `GET` | `/auth/me` | Validates bearer token and returns current identity |

Frontend login writes the session to `sessionStorage` under `civiclens_session`. The shared frontend API client reads `access_token` from that entry and sends `Authorization: Bearer ...` on API requests. `ProtectedRoute` validates the session with `/auth/me` and enforces the selected citizen/government portal role.

## 5. Citizen issue reporting implemented

The citizen report form is connected to the API. The backend validates the authenticated citizen, report fields, and uploaded image bytes; uploads evidence to the private Supabase Storage bucket; stores issue details and object paths; and returns signed image URLs only after checking ownership.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/issues` | Submit an issue with location fields and up to five photos as multipart form data; requires an `Idempotency-Key` UUID header |
| `GET` | `/issues` | List only the signed-in citizen's reports |
| `GET` | `/issues/{tracking_id}` | Fetch an owned report and short-lived photo URLs |

Submission uses an idempotency key to make retrying safe and prevent duplicate reports. Reusing the same key with different content is rejected. Image uploads that fail partway are cleaned up before the request fails. Storage setup and detailed request fields are in `ISSUE_REPORTING_SETUP.md`.

The frontend service `frontend/src/services/issueService.js` and hook `frontend/src/hooks/useCitizenIssues.js` connect citizen issue submission/list/detail flows to those endpoints.

## 6. Citizen Settings connected to the backend

The Settings page is citizen-only and is connected through `frontend/src/services/citizenSettingsService.js` and `frontend/src/services/apiClient.js`.

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/citizens/me/settings` | Load stored preferences; return defaults if the citizen has no row yet |
| `PUT` | `/citizens/me/settings` | Validate and upsert the citizen's full settings object |
| `DELETE` | `/citizens/me/settings` | Delete the citizen's row and return defaults |

Settings include the supported UI/AI language (`en`, `hi`, `te`), email/SMS/in-app notification preferences, font size, reduced motion, high contrast, and light/dark theme. Pydantic validates supported values. The repository derives the row's citizen ID from the already verified token and uses the backend-only service-role client. RLS is enabled, with access granted to the service role rather than browser roles.

The frontend loads saved preferences on page entry, disables editing until load completes, provides a retry if loading fails, sends changes on Save, and updates the existing settings event so the shell, notification display, and AI companion can respond to preferences. Reset calls the backend and restores defaults. Email and SMS switches only store preferences; actual delivery workflows are not implemented by those switches.

The user has applied `supabase/003_citizen_settings.sql`. A backend service-role query was verified after that and successfully reached the table (zero rows were present at the time, which is normal before a citizen saves preferences).

## 7. Frontend project map and current integration state

The frontend is under `frontend/` in the separate `ai-project` workspace.

- `src/App.jsx` — public, citizen, and government routes.
- `src/pages/` — landing, signup/login, citizen portal, issue reporting/details, settings, notifications, government portal, analytics, and department pages.
- `src/components/` — shared layouts, sidebars, headers, issue cards/details, analytics, landing-page sections, and AI companion components.
- `src/services/apiClient.js` — shared API base URL and bearer-token request wrapper.
- `src/services/authService.js` — frontend-to-backend login/register/session requests.
- `src/services/issueService.js` — citizen reporting/list/detail connection.
- `src/services/citizenSettingsService.js` — Settings API, normalization, local in-memory cache, and event dispatch.
- `src/data/` — static/demo data still used by some landing/dashboard/government presentation components.
- `src/styles/` — global, dashboard, landing, government, and AI companion styling.
- `tests/` — Playwright scenarios. These exist but have not been run as part of the most recent handoff verification.

The application is intentionally not wholly backend-driven yet. Citizen report submission/list/detail and citizen settings are backed by API routes. Some dashboard and government views still use `src/data/*Mock.js`. The notification service currently returns an empty list rather than fabricated notifications. The AI assistant endpoint is configurable and requires its frontend environment setting/backend capability to be present.

## 8. Current backend route coverage and known frontend gaps

The backend currently registers citizen auth, government auth, compatibility auth, session, citizen issues, and citizen settings routes. The following frontend service calls do **not** have matching backend routes in the current controller inventory and should be treated as future work, not as completed server features:

- Citizen profile save: frontend calls `PATCH /citizens/me/profile`; there is no profile controller/router in this backend yet.
- Citizen issue follow-up comments, additional evidence, and withdrawal requests: the frontend issue service references additional operations, but the current `issues_controller.py` only implements submit, list, and detail.
- Government issue listing/detail, triage updates, department assignment, and withdrawal review: frontend helpers/pages exist, but no government issue controller is registered. Parts of the government portal use mock data.
- Notification persistence/delivery: there is no notification controller or repository. The current notification service returns an empty list by design.
- Settings email/SMS delivery: preferences persist; mail/SMS notification delivery is not part of the settings feature.

Before using one of those unfinished operations, add it using the controller/model/service/repository pattern and enforce role, resource ownership, and validation server-side.

## 9. Environment and external services

Backend `.env` is in the backend project root. `.env.example` documents the variable names. Never commit or paste secret values into frontend code, documentation, chat, or logs.

Required or feature-specific settings include:

- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_KEY` — project anon/publishable key for Auth client flows.
- `SUPABASE_SERVICE_ROLE_KEY` — backend-only elevated key for repositories and storage; never put this in frontend `.env`.
- `JWT_SECRET_KEY`, `JWT_ALGORITHM` — government API JWT signing.
- `REDIS_URL` — OTP state and send-rate limit store; local default is `redis://localhost:6379/0`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD` — citizen OTP email delivery.
- `CORS_ORIGINS` — exact frontend origin(s), normally `http://localhost:5173` and/or `http://127.0.0.1:5173` for local work.
- `VITE_API_BASE_URL` — frontend API base URL, currently `http://127.0.0.1:8000` in `frontend/.env.local`.

The backend can import and start without all external integrations configured, but the corresponding feature requests will fail with setup/service errors. Redis must be running for OTP login. Supabase SQL migrations and the private Storage bucket must be configured for persisted data and images.

## 10. Running locally

### Backend

From `/Users/sharma/PycharmProjects/ai_project2` with the project virtual environment selected in PyCharm:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

API root: `http://127.0.0.1:8000/`
OpenAPI docs: `http://127.0.0.1:8000/docs`

### Frontend

From `/Users/sharma/PycharmProjects/ai-project/frontend`:

```bash
npm install
npm run dev -- --host 127.0.0.1
```

The local Vite address is normally `http://127.0.0.1:5173`. Confirm `VITE_API_BASE_URL` in `frontend/.env.local` matches the running backend. Restart Vite after changing frontend environment variables.

### Redis

Run a local Redis server separately if testing citizen OTP. Its address must match `REDIS_URL` in the backend `.env`.

## 11. Verification performed

Most recent checks recorded in this workspace:

- Backend `compileall` completed successfully.
- FastAPI OpenAPI generation included `/citizens/me/settings` with GET, PUT, and DELETE.
- Local backend root returned HTTP 200; frontend dev server returned HTTP 200.
- CORS preflight for `http://localhost:5173` succeeded. An unauthenticated settings request returned HTTP 401 as expected for a protected endpoint.
- The Supabase service-role client successfully queried `citizen_settings` after the user applied its SQL migration.
- Frontend `npm run lint` and `npm run build` completed successfully. Vite emitted a large JavaScript bundle warning; it did not fail the build.
- No authenticated end-to-end settings save/read/reset was run in the most recent verification, because that requires an active citizen session. Playwright E2E tests are present, but were not executed for this handoff.

## 12. Guidance for the next agent

1. Read this file, `ARCHITECTURE.md`, and the feature setup document before changing code.
2. Confirm which local project copy is open. Backend files exist in both `ai_project2` and the `ai-project` workspace; the frontend is in `ai-project/frontend`.
3. Preserve the controller/model/service/repository split. Keep service-role credentials on the server and derive resource ownership from verified tokens.
4. Do not assume all visible portal pages are backed by APIs. Use the route coverage section above as the current source map and verify before adding frontend calls.
5. Scope changes to the requested feature. Do not overwrite existing backend files wholesale when adding a component.
6. When new SQL is required, add a new migration and document the one-time Supabase setup. Do not put secrets in SQL or frontend files.
7. If reporting completion, state what was edited, what was verified, and which external setup or unimplemented workflow remains.
