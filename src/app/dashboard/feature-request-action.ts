"use server";

import { z } from "zod";
import { notifyFeatureRequest } from "~/lib/notifications";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({
  message: z.string().min(1).max(2000),
});

export type FeatureRequestState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success" };

export async function submitFeatureRequest(
  _prev: FeatureRequestState,
  formData: FormData,
): Promise<FeatureRequestState> {
  const user = await getUser();
  if (!user?.email) return { status: "error", message: "Not signed in." };

  const parsed = schema.safeParse({ message: formData.get("message") });
  if (!parsed.success) {
    return { status: "error", message: "Write a bit more detail." };
  }

  const { allowed } = await checkRateLimit(
    `feature-request:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many requests. Try again in a few minutes.",
    };
  }

  const access = await getAccessibleStartup(user.id, user.email);

  const supabase = await createClient();
  const { error } = await supabase.from("feature_requests").insert({
    owner_id: user.id,
    user_email: user.email,
    startup_name: access?.startup.name ?? null,
    message: parsed.data.message,
  });

  if (error) {
    return { status: "error", message: "Could not send your request." };
  }

  await notifyFeatureRequest(
    user.email,
    access?.startup.name ?? null,
    parsed.data.message,
  );

  return { status: "success" };
}
