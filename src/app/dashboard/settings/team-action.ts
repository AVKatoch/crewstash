"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

export type TeamState =
  | { status: "idle" }
  | { status: "error"; message: string };

const inviteSchema = z.object({
  email: z.string().email(),
});

export async function inviteCollaborator(
  _prev: TeamState,
  formData: FormData,
): Promise<TeamState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };
  const startup = await getUserStartup(user.id);
  if (!startup) return { status: "error", message: "No startup found." };

  const parsed = inviteSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "error", message: "Enter a valid email." };
  }
  if (parsed.data.email.toLowerCase() === user.email?.toLowerCase()) {
    return { status: "error", message: "That's your own email." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("startup_collaborators").insert({
    startup_id: startup.id,
    owner_id: user.id,
    invited_email: parsed.data.email.toLowerCase(),
  });

  if (error) {
    return {
      status: "error",
      message:
        error.code === "23505" ? "Already invited." : "Could not send invite.",
    };
  }

  revalidatePath("/dashboard/settings");
  return { status: "idle" };
}

export async function updateCollaboratorRole(
  collaboratorId: string,
  role: "viewer" | "editor",
) {
  const user = await getUser();
  if (!user) return;
  const supabase = await createClient();
  await supabase
    .from("startup_collaborators")
    .update({ role })
    .eq("id", collaboratorId)
    .eq("owner_id", user.id);
  revalidatePath("/dashboard/settings");
}

export async function removeCollaborator(collaboratorId: string) {
  const user = await getUser();
  if (!user) return;
  const supabase = await createClient();
  await supabase
    .from("startup_collaborators")
    .delete()
    .eq("id", collaboratorId)
    .eq("owner_id", user.id);
  revalidatePath("/dashboard/settings");
}
