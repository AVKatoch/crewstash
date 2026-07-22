-- Adds a post-onboarding viability assessment (verdict + summary stored on
-- startups) and a normalized checklist of next steps generated alongside it,
-- plus read-only admin access for the app's internal /admin dashboard.

alter table public.startups add column if not exists viability_verdict text
  check (viability_verdict is null or viability_verdict in ('promising', 'needs_validation', 'high_risk'));
alter table public.startups add column if not exists viability_summary text
  check (viability_summary is null or char_length(viability_summary) <= 1000);

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  position smallint not null default 0,
  title text not null check (char_length(title) between 1 and 200),
  detail text check (detail is null or char_length(detail) <= 500),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.checklist_items enable row level security;

create index if not exists checklist_items_startup_id_idx on public.checklist_items (startup_id);
create index if not exists checklist_items_owner_id_idx on public.checklist_items (owner_id);

grant select, insert, update on public.checklist_items to authenticated;

create policy "authenticated can select own checklist items"
  on public.checklist_items
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own checklist items"
  on public.checklist_items
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "authenticated can update own checklist items"
  on public.checklist_items
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Read-only access for the app's single internal admin account, used by the
-- /admin dashboard to show aggregate founder/startup stats. Kept as a literal
-- email allowlist (mirrors the pattern of other hardcoded config in this app,
-- e.g. the low-runway threshold) rather than a new role/table for one user.
create policy "admin can select all startups"
  on public.startups
  for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'avkpyxl@gmail.com');
