-- Backs a sliding-window rate limiter (see src/lib/rate-limit.ts). Only the
-- service-role client (which bypasses RLS) ever touches this table — rate
-- limiting has to work for unauthenticated requests like login and signup,
-- where there's no session to scope a normal policy to — so RLS is enabled
-- with zero grants/policies rather than opened up to anon or authenticated.
create table if not exists public.rate_limit_attempts (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_limit_attempts_key_created_idx
  on public.rate_limit_attempts (key, created_at);

alter table public.rate_limit_attempts enable row level security;
