// Single hardcoded admin allowlist for this app's one internal /admin
// dashboard. Mirrors the "admin can select all startups" RLS policy in
// supabase/migrations/20260720000000_add_viability_checklist_and_admin.sql —
// update both together if this ever needs to change.
const ADMIN_EMAILS = new Set(["avkpyxl@gmail.com"]);

export function isAdmin(email: string | null | undefined): boolean {
  return !!email && ADMIN_EMAILS.has(email);
}
