# Citizen settings setup

Settings are stored per authenticated citizen in `public.citizen_settings`.
The backend derives the citizen ID from the verified bearer token; clients
cannot choose or overwrite another citizen's settings row.

Before using the page, run `supabase/003_citizen_settings.sql` in the Supabase
SQL Editor. The table has row-level security enabled and grants access only to
the backend service role.

The settings API is:

- `GET /citizens/me/settings` — load saved preferences, or defaults on first use.
- `PUT /citizens/me/settings` — validate and save language, notification
  preferences, accessibility preferences, and theme.
- `DELETE /citizens/me/settings` — remove the saved row and return defaults.

Email and SMS preferences are persisted for notification workflows to honor.
Actual delivery depends on those notification workflows being implemented.
