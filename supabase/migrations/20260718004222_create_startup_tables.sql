-- Founder startup profiles, their goals, logged validation signals, and the
-- AI-generated (or fallback) setup checklist. Everything here sits behind
-- auth-guarded routes, so unlike waitlist there is no anon access at all.

create table if not exists public.startups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text not null check (char_length(description) between 1 and 2000),
  breadth text not null check (breadth in ('local', 'national', 'global')),
  created_at timestamptz not null default now()
);

alter table public.startups enable row level security;

grant select, insert, update on public.startups to authenticated;

create policy "authenticated can select own startup"
  on public.startups
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own startup"
  on public.startups
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "authenticated can update own startup"
  on public.startups
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());


-- Money goal, customer goal, and any founder-added custom goals all live
-- here, distinguished by `kind`, so scoring code iterates one list instead
-- of special-casing the two built-ins.
create table if not exists public.startup_goals (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('money', 'customers', 'custom')),
  title text not null check (char_length(title) between 1 and 120),
  unit text not null check (char_length(unit) between 1 and 20),
  target_value numeric(14, 2) not null check (target_value > 0),
  aggregation text not null check (aggregation in ('count', 'sum')),
  created_at timestamptz not null default now()
);

create index if not exists startup_goals_startup_id_idx on public.startup_goals (startup_id);
create index if not exists startup_goals_owner_id_idx on public.startup_goals (owner_id);

alter table public.startup_goals enable row level security;

grant select, insert on public.startup_goals to authenticated;

create policy "authenticated can select own startup goals"
  on public.startup_goals
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own startup goals"
  on public.startup_goals
  for insert
  to authenticated
  with check (owner_id = auth.uid());


-- Timestamped validation events logged against a specific goal. Score for a
-- goal is sum(amount) when aggregation = 'sum', or count(*) otherwise.
create table if not exists public.signals (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  goal_id uuid not null references public.startup_goals(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(14, 2) check (amount is null or amount >= 0),
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists signals_startup_id_idx on public.signals (startup_id);
create index if not exists signals_goal_id_idx on public.signals (goal_id);
create index if not exists signals_owner_id_idx on public.signals (owner_id);

alter table public.signals enable row level security;

grant select, insert on public.signals to authenticated;

create policy "authenticated can select own signals"
  on public.signals
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own signals"
  on public.signals
  for insert
  to authenticated
  with check (owner_id = auth.uid());


-- The AI-generated (or fallback) onboarding checklist, one row per step so
-- toggling a checkbox is a single-row update instead of a jsonb read-modify-write.
create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  position smallint not null,
  title text not null check (char_length(title) between 1 and 200),
  detail text check (detail is null or char_length(detail) <= 1000),
  completed boolean not null default false,
  source text not null check (source in ('ai', 'fallback')),
  created_at timestamptz not null default now(),
  unique (startup_id, position)
);

create index if not exists checklist_items_startup_id_idx on public.checklist_items (startup_id);
create index if not exists checklist_items_owner_id_idx on public.checklist_items (owner_id);

alter table public.checklist_items enable row level security;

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
