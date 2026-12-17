# Project architecture and feature pattern

## Layers

- `controllers/`: HTTP routes, request/response models, and auth dependencies.
- `models/`: request, response, and application identity schemas.
- `services/`: feature workflows and business rules.
- `repositories/`: Supabase, Redis, or other persistence/provider calls.
- `core/`: settings, security helpers, shared auth dependencies, and integrations.
- `scripts/`: trusted operator tasks, such as provisioning government users.
- `supabase/`: database schema changes.

Keep provider calls in repositories. Controllers should pass validated request data to a service and return its typed response. Services coordinate repositories and enforce business rules.

## Adding a feature

For a feature called `reports`, add its files in the existing layer folders:

```text
controllers/reports_controller.py
models/reports_model.py
services/reports_service.py
repositories/reports_repository.py
```

Include the router from `controllers/reports_controller.py` in `main.py`. Put database changes in a new, ordered SQL migration under `supabase/`. Keep that feature's business logic in its service and database queries in its repository.

For a separate browser frontend, set its exact origin in `CORS_ORIGINS` in `.env`. Do not use a wildcard origin with credentials enabled.

## Protecting a route

Use the shared dependency rather than decoding tokens in each controller:

```python
from fastapi import APIRouter, Depends
from core.auth_dependencies import require_user_type
from models.principal import CurrentUser

router = APIRouter(prefix="/citizen/profile", tags=["Citizen profile"])

@router.get("/me")
def get_my_profile(
    current_user: CurrentUser = Depends(require_user_type("citizen")),
):
    return {"user": current_user.model_dump()}
```

Use `Depends(get_current_user)` when both account types may access a route, or pass allowed types to `require_user_type(...)` when access is role-specific. Never accept a user ID or role from the request body as proof of identity; use the verified `current_user`.

## Token and frontend contract

Login responses have a stable `status`:

- Citizen password login: `status: "otp_required"`, `challenge_id`, and `expires_in`.
- Citizen OTP verification and government login: `status: "authenticated"`, a `user` object, `access_token`, `token_type`, and `expires_in`. Citizen sessions also include `refresh_token`.
- Signup: `status: "confirmation_required"` when Supabase requires email confirmation, otherwise `status: "created"`.

For protected API calls, the frontend sends `Authorization: Bearer <access_token>`. Citizen tokens are Supabase Auth tokens. Government tokens are API JWTs signed by this backend and are rechecked against the active employee roster on protected requests. Government users must log in again when their token expires; no government refresh-token flow is implemented.

Use `GET /auth/me` with the bearer token to restore the signed-in user after a page reload. OTP emails are limited per normalized email address; the API returns `429` and a `Retry-After` header when the configured send window is exceeded.

The government JWT is not automatically a Supabase Auth token. Do not send it to Supabase as if it were a citizen session. Keep government data access behind backend repositories unless Supabase is deliberately configured to accept the backend's token issuer.

## Before exposing new routes

- Require the shared auth dependency for private routes.
- Check role and resource ownership in the service/repository, not only in the frontend.
- Return a typed response model and avoid exposing database rows or credentials directly.
- Add automated tests for the allowed role, denied role, missing/invalid token, and the feature's main success/error cases.
- Add database changes as migrations and keep service-role credentials server-side.
