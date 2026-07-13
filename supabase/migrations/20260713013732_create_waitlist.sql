-- Waitlist signups collected from the public landing page CTA.
-- Anonymous visitors may insert their own email; nobody can read the list
-- back through the public API (only via the Supabase dashboard / service role).
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

grant insert on public.waitlist to anon, authenticated;

create policy "anon can join waitlist"
  on public.waitlist
  for insert
  to anon
  with check (true);

create policy "authenticated can join waitlist"
  on public.waitlist
  for insert
  to authenticated
  with check (true);
