"use server";

import { redirect } from "next/navigation";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

export type ResetStartupState =
  | { status: "idle" }
  | { status: "error"; message: string };

export async function resetStartup(
  _prev: ResetStartupState,
  formData: FormData,
): Promise<ResetStartupState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };

  const startup = await getUserStartup(user.id);
  if (!startup) {
    return { status: "error", message: "No startup found." };
  }

  if (formData.get("confirmName") !== startup.name) {
    return {
      status: "error",
      message: "Type your startup's name exactly to confirm.",
    };
  }

  const { allowed } = await checkRateLimit(
    `reset-startup:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) {
    return { status: "error", message: "Too many attempts. Try again soon." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("startups")
    .delete()
    .eq("id", startup.id);

  if (error) {
    return { status: "error", message: "Could not reset. Try again." };
  }

  redirect("/onboarding");
}
