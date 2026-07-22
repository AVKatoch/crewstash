import Link from "next/link";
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
          Create your Crewstash account and see your startup&apos;s runway in
          minutes.
        </p>
        <SignupForm />
        <p className="mt-4 text-center text-xs text-muted-foreground">
          By signing up, you agree to our{" "}
          <Link
            href="/terms"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
