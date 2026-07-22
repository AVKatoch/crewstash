-- Adds: revenue lines (via a `kind` column on spend_categories), historical
-- cash-balance snapshots for actual-vs-projected tracking, low-runway email
-- notification bookkeeping, and saved/named what-if scenarios.

alter table public.spend_categories
  add column if not exists kind text not null default 'spend' check (kind in ('spend', 'revenue'));

alter table public.startups
  add column if not exists low_runway_notified_at timestamptz;

-- One row per time the founder saves a cash balance — powers the "actual
-- cash balance over time" chart on Insights.
create table if not exists public.cash_snapshots (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  cash_balance numeric(14, 2) not null check (cash_balance >= 0),
  created_at timestamptz not null default now()
);

alter table public.cash_snapshots enable row level security;

create index if not exists cash_snapshots_startup_id_idx on public.cash_snapshots (startup_id);
create index if not exists cash_snapshots_owner_id_idx on public.cash_snapshots (owner_id);

grant select, insert on public.cash_snapshots to authenticated;

create policy "authenticated can select own cash snapshots"
  on public.cash_snapshots
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own cash snapshots"
  on public.cash_snapshots
  for insert
  to authenticated
  with check (owner_id = auth.uid());

-- A saved scenario is a name plus a list of adjustments layered on top of
-- the founder's current (base) spend/revenue categories — e.g. "remove the
-- Marketing category" or "cut Payroll by 20%" — so scenarios stay in sync
-- with the base plan instead of drifting as an independent copy.
create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.scenarios enable row level security;

create index if not exists scenarios_startup_id_idx on public.scenarios (startup_id);
create index if not exists scenarios_owner_id_idx on public.scenarios (owner_id);

grant select, insert, update, delete on public.scenarios to authenticated;

create policy "authenticated can select own scenarios"
  on public.scenarios
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own scenarios"
  on public.scenarios
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "authenticated can update own scenarios"
  on public.scenarios
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "authenticated can delete own scenarios"
  on public.scenarios
  for delete
  to authenticated
  using (owner_id = auth.uid());

create table if not exists public.scenario_adjustments (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.scenarios(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.spend_categories(id) on delete cascade,
  adjustment_type text not null check (adjustment_type in ('remove', 'percent', 'flat_delta')),
  value numeric(14, 2) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.scenario_adjustments enable row level security;

create index if not exists scenario_adjustments_scenario_id_idx on public.scenario_adjustments (scenario_id);
create index if not exists scenario_adjustments_owner_id_idx on public.scenario_adjustments (owner_id);

grant select, insert, delete on public.scenario_adjustments to authenticated;

create policy "authenticated can select own scenario adjustments"
  on public.scenario_adjustments
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own scenario adjustments"
  on public.scenario_adjustments
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "authenticated can delete own scenario adjustments"
  on public.scenario_adjustments
  for delete
  to authenticated
  using (owner_id = auth.uid());
