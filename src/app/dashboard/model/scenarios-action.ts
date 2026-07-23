"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import { signedMoney } from "~/lib/validation";

export type ScenarioActionState =
  | { status: "idle" }
  | { status: "error"; message: string };

const createSchema = z.object({
  name: z.string().min(1).max(80),
});

export async function createScenario(
  _prev: ScenarioActionState,
  formData: FormData,
): Promise<ScenarioActionState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return { status: "error", message: "No startup found." };
  if (access.role === "viewer") {
    return { status: "error", message: "You have view-only access." };
  }
  const { startup } = access;

  const parsed = createSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { status: "error", message: "Give the scenario a name." };
  }

  const { allowed } = await checkRateLimit(
    `scenarios:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many changes. Try again in a few minutes.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("scenarios").insert({
    startup_id: startup.id,
    owner_id: startup.owner_id,
    name: parsed.data.name,
  });
  if (error) return { status: "error", message: "Could not create scenario." };

  revalidatePath("/dashboard", "layout");
  return { status: "idle" };
}

export async function deleteScenario(scenarioId: string) {
  const user = await getUser();
  if (!user) return;
  const parsedId = z.string().uuid().safeParse(scenarioId);
  if (!parsedId.success) return;

  const access = await getAccessibleStartup(user.id, user.email);
  if (!access || access.role === "viewer") return;

  const { allowed } = await checkRateLimit(
    `scenarios:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) return;

  const supabase = await createClient();
  await supabase
    .from("scenarios")
    .delete()
    .eq("id", parsedId.data)
    .eq("owner_id", access.startup.owner_id);

  revalidatePath("/dashboard", "layout");
}

const addAdjustmentSchema = z.object({
  scenarioId: z.string().uuid(),
  categoryId: z.string().uuid(),
  adjustmentType: z.enum(["remove", "percent", "flat_delta"]),
  value: signedMoney(),
});

export async function addAdjustment(
  _prev: ScenarioActionState,
  formData: FormData,
): Promise<ScenarioActionState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return { status: "error", message: "No startup found." };
  if (access.role === "viewer") {
    return { status: "error", message: "You have view-only access." };
  }

  const parsed = addAdjustmentSchema.safeParse({
    scenarioId: formData.get("scenarioId"),
    categoryId: formData.get("categoryId"),
    adjustmentType: formData.get("adjustmentType"),
    value: formData.get("value") || 0,
  });
  if (!parsed.success) {
    return { status: "error", message: "Pick a category and adjustment." };
  }

  const { allowed } = await checkRateLimit(
    `scenarios:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many changes. Try again in a few minutes.",
    };
  }

  const supabase = await createClient();

  // Belt-and-suspenders on top of RLS (which already scopes inserts to
  // owner_id = auth.uid()): confirm the scenario and category actually
  // belong to this startup before linking them, rather than trusting IDs
  // submitted from the client.
  const [{ data: scenario }, { data: category }] = await Promise.all([
    supabase
      .from("scenarios")
      .select("id")
      .eq("id", parsed.data.scenarioId)
      .eq("owner_id", access.startup.owner_id)
      .maybeSingle(),
    supabase
      .from("spend_categories")
      .select("id")
      .eq("id", parsed.data.categoryId)
      .eq("startup_id", access.startup.id)
      .maybeSingle(),
  ]);
  if (!scenario || !category) {
    return { status: "error", message: "Pick a category and adjustment." };
  }

  const { error } = await supabase.from("scenario_adjustments").insert({
    scenario_id: parsed.data.scenarioId,
    owner_id: access.startup.owner_id,
    category_id: parsed.data.categoryId,
    adjustment_type: parsed.data.adjustmentType,
    value: parsed.data.adjustmentType === "remove" ? 0 : parsed.data.value,
  });
  if (error) return { status: "error", message: "Could not add adjustment." };

  revalidatePath("/dashboard", "layout");
  return { status: "idle" };
}

export async function removeAdjustment(adjustmentId: string) {
  const user = await getUser();
  if (!user) return;
  const parsedId = z.string().uuid().safeParse(adjustmentId);
  if (!parsedId.success) return;

  const access = await getAccessibleStartup(user.id, user.email);
  if (!access || access.role === "viewer") return;

  const { allowed } = await checkRateLimit(
    `scenarios:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) return;

  const supabase = await createClient();
  await supabase
    .from("scenario_adjustments")
    .delete()
    .eq("id", parsedId.data)
    .eq("owner_id", access.startup.owner_id);

  revalidatePath("/dashboard", "layout");
}
