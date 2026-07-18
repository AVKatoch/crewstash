import { redirect } from "next/navigation";
import { SignOutButton } from "~/components/dashboard/sign-out-button";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const startup = await getUserStartup(user.id);
  if (!startup) redirect("/onboarding");

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-14 items-center justify-between border-b border-border px-6">
        <span className="font-semibold tracking-tight text-foreground">
          crewstash
        </span>
        <SignOutButton />
      </header>
      {children}
    </div>
  );
}
