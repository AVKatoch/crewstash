-- Bank linking (simulated) has been removed entirely in favor of founders
-- entering their own starting investment capital directly. This column was
-- never wired to anything functional, so it's safe to drop.

alter table public.startups drop column if exists bank_linked;
