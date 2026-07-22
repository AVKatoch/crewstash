import { redirect } from "next/navigation";
import { DashboardShell } from "~/components/dashboard/dashboard-shell";
import { getAccessibleStartup, getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

const ONBOARDING_PROMPTS = [
  "What categories should I include?",
  "How detailed should my startup idea be?",
  "How much capital should I start with?",
];

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const startup = await getUserStartup(user.id);
  if (startup?.viability_verdict) redirect("/dashboard");

  if (!startup) {
    const access = await getAccessibleStartup(user.id, user.email);
    if (access) redirect("/dashboard"); // invited as a collaborator, not an owner
  }

  return (
    <DashboardShell
      startupName="New startup"
      userEmail={user.email ?? ""}
      aiPrompts={ONBOARDING_PROMPTS}
    >
      {children}
    </DashboardShell>
  );
}
