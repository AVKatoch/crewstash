-- Pivot crewstash from idea-validation (goals/signals/checklist) to a
-- cash-runway simulator: founders link a bank balance (simulated for MVP),
-- define planned monthly spend categories, and get a projected runway with
-- scenario modeling. Drops the now-unused idea-validation tables and adds
-- the columns/tables the new model needs.

alter table public.startups drop column if exists breadth;
alter table public.startups add column if not exists industry text;
alter table public.startups add column if not exists funding_stage text;
alter table public.startups add column if not exists fiscal_start_month smallint not null default 1 check (fiscal_start_month between 1 and 12);
alter table public.startups add column if not exists cash_balance numeric(14, 2) not null default 0 check (cash_balance >= 0);
alter table public.startups add column if not exists scenario_mode text not null default 'base' check (scenario_mode in ('base', 'conservative', 'growth'));
alter table public.startups add column if not exists include_contractor_spend boolean not null default true;
alter table public.startups add column if not exists include_planned_hires boolean not null default true;
alter table public.startups add column if not exists conservative_hiring boolean not null default true;
alter table public.startups add column if not exists notify_low_runway boolean not null default true;
alter table public.startups add column if not exists bank_linked boolean not null default false;

drop table if exists public.signals;
drop table if exists public.checklist_items;
drop table if exists public.startup_goals;

-- Planned monthly spend categories (Employees, Marketing, Contractors, ...)
-- that drive the burn-rate and runway calculation.
create table if not exists public.spend_categories (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  monthly_amount numeric(14, 2) not null check (monthly_amount >= 0),
  position smallint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.spend_categories enable row level security;

create index if not exists spend_categories_startup_id_idx on public.spend_categories (startup_id);
create index if not exists spend_categories_owner_id_idx on public.spend_categories (owner_id);

grant select, insert, update, delete on public.spend_categories to authenticated;

create policy "authenticated can select own categories"
  on public.spend_categories
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own categories"
  on public.spend_categories
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "authenticated can update own categories"
  on public.spend_categories
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "authenticated can delete own categories"
  on public.spend_categories
  for delete
  to authenticated
  using (owner_id = auth.uid());

-- Lightweight feed for the "Latest changes" panel — one row per settings /
-- category / bank-link edit.
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references public.startups(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 300),
  created_at timestamptz not null default now()
);

alter table public.activity_log enable row level security;

create index if not exists activity_log_startup_id_idx on public.activity_log (startup_id);
create index if not exists activity_log_owner_id_idx on public.activity_log (owner_id);

grant select, insert on public.activity_log to authenticated;

create policy "authenticated can select own activity"
  on public.activity_log
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own activity"
  on public.activity_log
  for insert
  to authenticated
  with check (owner_id = auth.uid());
