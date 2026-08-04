import { redirect } from "next/navigation";
import { AssessmentForm } from "~/components/onboarding/assessment-form";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function AssessmentPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const startup = await getUserStartup(user.id);
  if (!startup) redirect("/onboarding");
  if (startup.viability_verdict) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-lg">
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
          A quick reality check on {startup.name}
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Answer a few quick questions and Crewstash AI will read your own
          answers back honestly — not falsely encouraging — and build you a
          checklist of what to do next. This isn't independent market research,
          just a clear-eyed look at what you already know.
        </p>
        <AssessmentForm />
      </div>
    </main>
  );
}
