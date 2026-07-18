import { redirect } from "next/navigation";
import { LoginForm } from "~/components/auth/login-form";
import { getUser } from "~/lib/supabase/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getUser();
  if (user) redirect("/dashboard");

  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Sign in to your crewstash account.
        </p>
        {error === "confirm_failed" && (
          <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            That confirmation link didn&apos;t work — it may have expired. Try
            signing up again.
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
