import { redirect } from "next/navigation";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  const startup = await getUserStartup(user.id);
  if (startup) redirect("/dashboard");

  return children;
}
