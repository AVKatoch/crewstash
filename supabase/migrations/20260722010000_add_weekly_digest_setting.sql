-- Adds an opt-out toggle for the weekly runway digest email, sent by a
-- scheduled Cloudflare Cron Trigger hitting /api/cron/weekly-digest.
alter table public.startups
  add column if not exists notify_weekly_digest boolean not null default true;
