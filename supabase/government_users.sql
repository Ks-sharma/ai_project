-- Run in the Supabase SQL Editor.
-- Government accounts are provisioned by a trusted administrator/script.
-- Never store plaintext passwords or expose this table to client applications.

create table if not exists public.government_users (
    employee_id text primary key check (employee_id = btrim(employee_id) and length(employee_id) > 0),
    full_name text not null check (length(btrim(full_name)) > 0),
    password_hash text not null,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

alter table public.government_users enable row level security;
revoke all on table public.government_users from anon, authenticated;
grant select, insert, update, delete on table public.government_users to service_role;
