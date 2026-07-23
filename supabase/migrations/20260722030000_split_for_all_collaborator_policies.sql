-- Security audit follow-up: this project's convention (see .claude/rules)
-- is one granular RLS policy per operation, never `for all` — a `for all`
-- policy can't be tightened for a single operation later without first
-- splitting it, and it's easy to lose track of which operations it actually
-- covers. The three policies below (added in
-- 20260721000000_add_team_and_feature_requests.sql) used `for all`; this
-- splits each into insert/update/delete policies with identical logic to
-- what `for all` was already enforcing, so no access actually changes.

drop policy if exists "editor collaborators can write categories" on public.spend_categories;

create policy "editor collaborators can insert categories"
  on public.spend_categories
  for insert
  to authenticated
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "editor collaborators can update categories"
  on public.spend_categories
  for update
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "editor collaborators can delete categories"
  on public.spend_categories
  for delete
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = spend_categories.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

drop policy if exists "editor collaborators can write scenarios" on public.scenarios;

create policy "editor collaborators can insert scenarios"
  on public.scenarios
  for insert
  to authenticated
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "editor collaborators can update scenarios"
  on public.scenarios
  for update
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ))
  with check (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "editor collaborators can delete scenarios"
  on public.scenarios
  for delete
  to authenticated
  using (exists (
    select 1 from public.startup_collaborators sc
    where sc.startup_id = scenarios.startup_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

drop policy if exists "editor collaborators can write scenario adjustments" on public.scenario_adjustments;

create policy "editor collaborators can insert scenario adjustments"
  on public.scenario_adjustments
  for insert
  to authenticated
  with check (exists (
    select 1 from public.scenarios s
    join public.startup_collaborators sc on sc.startup_id = s.startup_id
    where s.id = scenario_adjustments.scenario_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));

create policy "editor collaborators can update scenario adjustments"
  on public.scenario_adjustments
  for update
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

create policy "editor collaborators can delete scenario adjustments"
  on public.scenario_adjustments
  for delete
  to authenticated
  using (exists (
    select 1 from public.scenarios s
    join public.startup_collaborators sc on sc.startup_id = s.startup_id
    where s.id = scenario_adjustments.scenario_id and sc.user_id = auth.uid() and sc.role = 'editor'
  ));
