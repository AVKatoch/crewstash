import { redirect } from "next/navigation";
import { OnboardingForm } from "~/components/onboarding/onboarding-form";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const { new: creatingNew } = await searchParams;
  const startup = await getUserStartup(user.id);
  if (startup && !creatingNew) redirect("/onboarding/assessment");

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome to Crewstash
        </h1>
        <p className="text-sm text-muted-foreground">
          Two quick steps: tell us about your startup, then set your budget.
          We&apos;ll turn it into a runway you can track from day one.
        </p>
      </div>
      <div className="max-w-xl">
        <OnboardingForm />
      </div>
    </div>
  );
}
