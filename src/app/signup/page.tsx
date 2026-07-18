import { redirect } from "next/navigation";
import { SignupForm } from "~/components/auth/signup-form";
import { getUser } from "~/lib/supabase/auth";

export default async function SignupPage() {
  const user = await getUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
          Get started
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Create your crewstash account to start validating your idea.
        </p>
        <SignupForm />
      </div>
    </main>
  );
}
