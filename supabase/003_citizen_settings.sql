-- Apply in the Supabase SQL Editor to enable persistent citizen preferences.
-- Only the backend service-role client reads or writes this table.

create table if not exists public.citizen_settings (
    citizen_id uuid primary key references auth.users(id) on delete cascade,
    settings jsonb not null check (jsonb_typeof(settings) = 'object'),
    updated_at timestamptz not null default now()
);

alter table public.citizen_settings enable row level security;
revoke all on table public.citizen_settings from anon, authenticated;
grant select, insert, update, delete on table public.citizen_settings to service_role;
