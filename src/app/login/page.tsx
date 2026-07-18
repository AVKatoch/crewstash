import { redirect } from "next/navigation";
import { LoginForm } from "~/components/auth/login-form";
import { getUser } from "~/lib/supabase/auth";

export default async function LoginPage() {
  const user = await getUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Sign in to your crewstash account.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
