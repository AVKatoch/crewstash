-- Adds team/co-founder access (invite by email, viewer or editor role) and a
-- feature-request inbox that founders can submit to and only the app admin
-- can read.

create table if not exists public.startup_collaborators (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  invited_email text not null check (char_length(invited_email) between 3 and 255),
  user_id uuid references auth.users(id) on delete cascade,
  role text not null default 'viewer' check (role in ('viewer', 'editor')),
  created_at timestamptz not null default now(),
  unique (startup_id, invited_email)
);

alter table public.startup_collaborators enable row level security;

create index if not exists startup_collaborators_startup_id_idx on public.startup_collaborators (startup_id);
create index if not exists startup_collaborators_owner_id_idx on public.startup_collaborators (owner_id);
create index if not exists startup_collaborators_user_id_idx on public.startup_collaborators (user_id);

grant select, insert, update, delete on public.startup_collaborators to authenticated;

-- Owner manages the invite list.
create policy "owner can select collaborators"
  on public.startup_collaborators
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "owner can insert collaborators"
  on public.startup_collaborators
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "owner can update collaborator role"
  on public.startup_collaborators
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "owner can delete collaborators"
  on public.startup_collaborators
  for delete
  to authenticated
  using (owner_id = auth.uid());

-- The invited person can see their own invite row (to know which startup and
-- role they have) and can claim it (attach their user_id) the first time
-- they're resolved by email, since the invite is created before they exist
-- as a linked user_id.
create policy "collaborator can select own invite"
  on public.startup_collaborators
  for select
  to authenticated
  using (user_id = auth.uid() or invited_email = (auth.jwt() ->> 'email'));

create policy "collaborator can claim invite"
  on public.startup_collaborators
  for update
  to authenticated
  using (invited_email = (auth.jwt() ->> 'email') and user_id is null)
  with check (user_id = auth.uid());

-- Read access to the startup and its data for any collaborator (viewer or
-- editor); write access restricted to editors. Owners keep their existing
-- owner_id-based policies untouched.
create policy "collaborators can select startup"
  on public.startups
  for select
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = startups.id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can update startup"
  on public.startups
  for update
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = startups.id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = startups.id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "collaborators can select categories"
  on public.spend_categories
  for select
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can write categories"
  on public.spend_categories
  for all
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "collaborators can select activity"
  on public.activity_log
  for select
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = activity_log.startup_id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can insert activity"
  on public.activity_log
  for insert
  to authenticated
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = activity_log.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "collaborators can select cash snapshots"
  on public.cash_snapshots
  for select
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = cash_snapshots.startup_id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can insert cash snapshots"
  on public.cash_snapshots
  for insert
  to authenticated
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = cash_snapshots.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "collaborators can select checklist items"
  on public.checklist_items
  for select
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = checklist_items.startup_id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can update checklist items"
  on public.checklist_items
  for update
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = checklist_items.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = checklist_items.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "collaborators can select scenarios"
  on public.scenarios
  for select
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can write scenarios"
  on public.scenarios
  for all
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "collaborators can select scenario adjustments"
  on public.scenario_adjustments
  for select
  to authenticated
  using (exists (
    select 1 from public.scenarios s
    join public.startup_collaborators sc on sc.startup_id = s.startup_id
    where s.id = scenario_adjustments.scenario_id and sc.user_id = auth.uid()
  ));

create policy "editor collaborators can write scenario adjustments"
  on public.scenario_adjustments
  for all
  to authenticated
  using (exists (
    select 1 from public.scenarios s
    join public.startup_collaborators sc on sc.startup_id = s.startup_id
    where s.id = scenario_adjustments.scenario_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.scenarios s
    join public.startup_collaborators sc on sc.startup_id = s.startup_id
    where s.id = scenario_adjustments.scenario_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

-- Feature requests: any authenticated user can submit; only the app admin
-- (see src/lib/admin.ts) can read them back.
create table if not exists public.feature_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  user_email text not null check (char_length(user_email) between 3 and 255),
  startup_name text,
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.feature_requests enable row level security;

create index if not exists feature_requests_owner_id_idx on public.feature_requests (owner_id);

grant select, insert on public.feature_requests to authenticated;

create policy "authenticated can insert own feature requests"
  on public.feature_requests
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "admin can select feature requests"
  on public.feature_requests
  for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'avkpyxl@gmail.com');
