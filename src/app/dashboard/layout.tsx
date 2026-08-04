import { redirect } from "next/navigation";
import { DashboardShell } from "~/components/dashboard/dashboard-shell";
import { isAdmin } from "~/lib/admin";
import { getAccessibleStartup, getUserStartups } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) redirect("/onboarding");

  const { startup, role } = access;
  if (role === "owner" && !startup.viability_verdict) {
    redirect("/onboarding/assessment");
  }

  const ownedStartups =
    role === "owner"
      ? (await getUserStartups(user.id)).map((s) => ({
          id: s.id,
          name: s.name,
        }))
      : [];

  return (
    <DashboardShell
      startupName={startup.name}
      userEmail={user.email ?? ""}
      isAdmin={isAdmin(user.email)}
      role={role}
      ownedStartups={ownedStartups}
      activeStartupId={role === "owner" ? startup.id : undefined}
    >
      {children}
    </DashboardShell>
  );
}
