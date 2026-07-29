-- Security fix: RLS policies on `startups` and `subscriptions` only ever
-- checked row ownership/collaborator role, never which columns a write
-- touched. Since Postgres enforces column-level grants independently of
-- RLS, an authenticated user could PATCH their own `subscriptions` row
-- directly via the Supabase REST API and set status = 'active' (bypassing
-- Stripe entirely), or an invited "editor" collaborator could PATCH a
-- `startups` row and overwrite owner_id to themselves (hijacking
-- ownership). Both are fixed by narrowing the `update` grant to an
-- explicit column allowlist that excludes owner_id/status, matching what
-- the app's own code actually needs to write as `authenticated`.

-- startups: owner_id must never be authenticated-writable. Every column
-- below is the exact set the app updates via the user-scoped client
-- (settings-action.ts, run-simulation-action.ts, assessment-action.ts,
-- notifications.ts).
revoke update on public.startups from authenticated;
grant update (
  name,
  description,
  cash_balance,
  industry,
  funding_stage,
  fiscal_start_month,
  scenario_mode,
  include_contractor_spend,
  include_planned_hires,
  conservative_hiring,
  notify_low_runway,
  notify_weekly_digest,
  low_runway_notified_at,
  viability_verdict,
  viability_summary
) on public.startups to authenticated;

-- subscriptions: billing state must only ever be written server-side after
-- verifying with Stripe (checkout confirmation, webhook), using the
-- service-role client, which bypasses grants/RLS entirely. Authenticated
-- users should never be able to write this table directly.
revoke insert, update on public.subscriptions from authenticated;
