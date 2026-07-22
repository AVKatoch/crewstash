-- Stripe-backed subscription status per startup owner. Written both by the
-- owner's own session right after checkout (client_reference_id round trip)
-- and by the Stripe webhook (which needs the service-role key to bypass RLS
-- since it isn't running as any particular user).

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text,
  status text not null default 'inactive' check (status in ('inactive', 'active', 'past_due', 'canceled')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create index if not exists subscriptions_owner_id_idx on public.subscriptions (owner_id);
create index if not exists subscriptions_stripe_customer_id_idx on public.subscriptions (stripe_customer_id);

grant select, insert, update on public.subscriptions to authenticated;

create policy "authenticated can select own subscription"
  on public.subscriptions
  for select
  to authenticated
  using (owner_id = auth.uid());

create policy "authenticated can insert own subscription"
  on public.subscriptions
  for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy "authenticated can update own subscription"
  on public.subscriptions
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
