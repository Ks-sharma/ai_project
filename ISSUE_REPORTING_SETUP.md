# Citizen issue reporting setup

The authenticated citizen portal submits a multipart form to `POST /issues`.
The API validates the citizen's Supabase access token, validates report fields
and image bytes, uploads images to the private `issue-evidence` Storage bucket,
and stores the report and image object paths in `public.issues`.

## Supabase setup

1. In the Supabase SQL Editor, run `supabase/002_citizen_issues.sql`.
2. Set `SUPABASE_SERVICE_ROLE_KEY` in the backend `.env` to the project's
   server-only service role key. Keep it out of frontend environment files.
3. Confirm `SUPABASE_URL`, `SUPABASE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are
   configured before starting FastAPI.

The migration creates a private bucket with JPEG, PNG, and WEBP content types
and a 5 MB per-object limit. The frontend and server enforce a maximum of five
images per report. The backend uses short-lived signed URLs for report images
after verifying that the requesting citizen owns the report.

## API contract

- `POST /issues`: multipart fields `title`, `category`, `description`,
  `street_address`, `locality`, optional `landmark`, `city`, `pin_code`, and
  zero to five repeated `photos` files. Requires a citizen bearer token and an
  `Idempotency-Key` UUID header.
- `GET /issues`: returns only reports owned by the signed-in citizen.
- `GET /issues/{tracking_id}`: returns an owned report and short-lived signed
  image URLs. A report owned by another user returns 404.

The same idempotency key is retained across retries from the form, preventing a
lost response or double click from creating duplicate reports. The backend
fingerprints the report fields and image bytes; reusing a key for different
content returns `409 Conflict`. Photo upload failures are cleaned up before the
request fails. A failed request can be retried safely from the review step.
