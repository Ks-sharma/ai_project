# Authentication setup

This API supports two separate account types with separate controllers and login flows.

## Citizen accounts

- Frontend compatibility routes: `POST /auth/register` accepts `full_name`, `email`, `password`, and an optional E.164 `phone`; `POST /auth/login` dispatches the citizen flow when `requested_role` is `citizen`.
- The frontend submits the automatically emailed login code to `POST /auth/verify-otp`.
- `POST /auth/citizens/signup`: create an account using email, password, and full name.
- `POST /auth/citizens/login`: authenticate with email and password; this sends a one-time code to the citizen's email.
- `POST /auth/citizens/verify-otp`: submit the `challenge_id` and six-digit code to receive Supabase session tokens.
- `GET /auth/me`: send the access token as a bearer token to get the verified current user.
- Citizen identity and password storage are handled by Supabase Auth.
- Configure email confirmation in the Supabase dashboard if you want signup confirmation.
- OTP challenges and their attempt counts are stored in Redis with a short expiry. OTP values are hashed before storage, and a challenge is consumed once on successful verification.
- OTP delivery is rate-limited per citizen email address in Redis.
- Successful authentication responses include a stable `status`, `user` summary, and bearer-token fields for the frontend. See [ARCHITECTURE.md](ARCHITECTURE.md) for the response contract.

## Government accounts

- Government users do not sign themselves up and do not need email addresses.
- The shared frontend route `POST /auth/login` dispatches government login when `requested_role` is `government`. Send the provisioned `employee_id` and password; government login does not use email or OTP.
- A trusted administrator provisions each account with `python -m scripts.provision_government_user`.
- The script writes the employee ID, name, and a bcrypt password hash to `public.government_users`; it never stores the plaintext password.
- `POST /auth/government/login` looks up the employee ID using the backend-only Supabase service role key, checks that the account is active, verifies the password, and returns a signed API access token.
- The government token is a backend JWT. Citizen tokens are Supabase Auth tokens.
- Government JWTs are for this API. They are not automatically usable as Supabase Auth tokens or database RLS identities.

## Protecting future API routes

Use `Depends(get_current_user)` or `Depends(require_user_type("citizen"))` / `Depends(require_user_type("government_employee"))` from `core.auth_dependencies`. The dependency validates the bearer token and returns a `CurrentUser`; use that verified identity in the service instead of trusting a user ID or role sent by the frontend. See [ARCHITECTURE.md](ARCHITECTURE.md) for a feature file layout and route example.

## Setup

1. Install dependencies: `pip install -r requirements.txt`.
2. Copy `.env.example` to `.env`. Replace the sample values with your Supabase URL, public/anon key, server-only service role key, a long random JWT secret, and SMTP credentials. The API can start before credentials are set, but authentication endpoints will return a setup error until the relevant values are configured.
3. Run `supabase/government_users.sql` in the Supabase SQL Editor.
4. Provision government users with the script above.
5. Start Redis and confirm `REDIS_URL` points to it.
6. Start the API with `uvicorn main:app --reload`.

Keep `.env` and the service role key out of source control and frontend applications. Government accounts can be disabled by setting `is_active = false` in the trusted database console.

## First-run configuration

If the app reports missing `SUPABASE_URL`, `SUPABASE_KEY`, or `JWT_SECRET_KEY`, create `.env` from `.env.example` in the project root and replace the sample values. Generate the JWT secret with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Citizen OTP also needs SMTP settings and a running Redis server. Government login additionally needs `SUPABASE_SERVICE_ROLE_KEY` and the SQL table above.
