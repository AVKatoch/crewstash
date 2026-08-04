import { redirect } from "next/navigation";
import { DashboardShell } from "~/components/dashboard/dashboard-shell";
import { getUser } from "~/lib/supabase/auth";

const ONBOARDING_PROMPTS = [
  "What categories should I include?",
  "How detailed should my startup idea be?",
  "How much capital should I start with?",
];

// Startup-based redirects live in page.tsx / assessment/page.tsx instead of
// here — this layout can't see searchParams, and the "+ New startup" flow
// needs a page-level ?new=1 escape hatch from the usual "already onboarded"
// redirect that a layout-level check couldn't honor.
export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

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
