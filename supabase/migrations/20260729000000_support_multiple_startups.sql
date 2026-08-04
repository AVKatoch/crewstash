-- Removes the one-startup-per-user constraint so a founder running more
-- than one bet (or an agency/portfolio operator) can own multiple startups.
-- The unique constraint on owner_id also served as its implicit index, so
-- this replaces it with a plain index to keep ownership lookups fast.
--
-- Uses pg_constraint introspection rather than a hardcoded constraint name
-- since Postgres's auto-generated name for an inline `unique` column
-- modifier isn't worth risking a silent no-op if guessed wrong.

do $$
declare
  target_constraint text;
begin
  select con.conname into target_constraint
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  join pg_attribute att
    on att.attrelid = rel.oid and att.attnum = any(con.conkey)
  where rel.relname = 'startups'
    and con.contype = 'u'
    and att.attname = 'owner_id'
  limit 1;

  if target_constraint is not null then
    execute format('alter table public.startups drop constraint %I', target_constraint);
  end if;
end $$;

create index if not exists startups_owner_id_idx on public.startups (owner_id);
