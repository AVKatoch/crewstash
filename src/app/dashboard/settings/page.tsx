import { BillingSettings } from "~/components/dashboard/billing-settings";
import { DangerZone } from "~/components/dashboard/danger-zone";
import { SettingsForm } from "~/components/dashboard/settings-form";
import { TeamSettings } from "~/components/dashboard/team-settings";
import { getAccessibleStartup } from "~/lib/startup";
import { getSubscription } from "~/lib/subscription";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

export default async function SettingsPage() {
  const user = await getUser();
  if (!user) return null;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return null;
  const { startup, role } = access;

  let collaborators: {
    id: string;
    invited_email: string;
    role: "viewer" | "editor";
    user_id: string | null;
  }[] = [];

  let subscription = null;
  if (role === "owner") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("startup_collaborators")
      .select("id, invited_email, role, user_id")
      .eq("startup_id", startup.id)
      .order("created_at");
    collaborators = data ?? [];
    subscription = await getSubscription(user.id);
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Settings
      </h1>
      <SettingsForm
        startup={startup}
        userEmail={user.email ?? ""}
        readOnly={role === "viewer"}
      />
      {role === "owner" && <TeamSettings collaborators={collaborators} />}
      {role === "owner" && <BillingSettings subscription={subscription} />}
      {role === "owner" && <DangerZone startupName={startup.name} />}
    </div>
  );
}
