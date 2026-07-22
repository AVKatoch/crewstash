import { redirect } from "next/navigation";
import { isAdmin } from "~/lib/admin";
import { getUser } from "~/lib/supabase/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user || !isAdmin(user.email)) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background text-foreground">{children}</div>
  );
}
