-- Apply in the Supabase SQL Editor before enabling citizen report submission.
-- The application server uses SUPABASE_SERVICE_ROLE_KEY. Never expose it to Vite.

create table if not exists public.issues (
    id uuid primary key,
    tracking_id text not null unique,
    idempotency_key uuid not null,
    request_hash text not null check (request_hash ~ '^[0-9a-f]{64}$'),
    citizen_id uuid not null references auth.users(id) on delete cascade,
    title text not null check (char_length(title) between 5 and 160),
    category text not null check (category in (
        'Roads & Potholes', 'Street Lighting', 'Sanitation', 'Drainage & Water',
        'Public Safety', 'Parks & Public Spaces', 'Other'
    )),
    description text not null check (char_length(description) between 20 and 5000),
    street_address text not null check (char_length(street_address) between 3 and 300),
    locality text not null check (char_length(locality) between 2 and 160),
    landmark text check (landmark is null or char_length(landmark) <= 200),
    city text not null check (char_length(city) between 2 and 120),
    pin_code text not null check (pin_code ~ '^[0-9]{6}$'),
    status text not null default 'reported' check (status in (
        'reported', 'awaiting_review', 'under_review', 'assigned',
        'in_progress', 'resolved', 'rejected', 'withdrawn'
    )),
    photos jsonb not null default '[]'::jsonb check (jsonb_typeof(photos) = 'array'),
    timeline jsonb not null default '[]'::jsonb check (jsonb_typeof(timeline) = 'array'),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (citizen_id, idempotency_key)
);

create index if not exists issues_citizen_created_idx
    on public.issues (citizen_id, created_at desc);
alter table public.issues enable row level security;
revoke all on table public.issues from anon, authenticated;
grant select, insert on table public.issues to service_role;

-- Evidence stays private. The backend creates short-lived signed URLs after
-- checking the requesting citizen owns the parent report.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'issue-evidence',
    'issue-evidence',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
