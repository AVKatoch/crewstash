-- Lets a startup's owner delete it entirely (a "reset my idea and start
-- over" action). No delete grant/policy existed on startups at all before
-- this, so owners had no way to do this short of a manual DB operation.
-- Every child table already cascades on startup delete, so this one
-- statement cleans up goals, categories, scenarios, checklist items, etc.
-- Restricted to the owner (not editor/viewer collaborators).

grant delete on public.startups to authenticated;

create policy "owner can delete own startup"
  on public.startups
  for delete
  to authenticated
  using (owner_id = auth.uid());
