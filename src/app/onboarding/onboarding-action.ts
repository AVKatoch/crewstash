"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { generateChecklist } from "~/lib/ai/generate-checklist";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

const customGoalSchema = z.object({
  title: z.string().min(1).max(120),
  unit: z.string().min(1).max(20),
  targetValue: z.coerce.number().positive(),
});

const schema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(2000),
  breadth: z.enum(["local", "national", "global"]),
  moneyGoal: z.coerce.number().positive(),
  customerGoal: z.coerce.number().positive(),
  customGoals: z.array(customGoalSchema).max(10),
});

export type OnboardingState =
  | { status: "idle" }
  | { status: "error"; message: string };

function inferAggregation(unit: string): "count" | "sum" {
  const normalized = unit.trim().toLowerCase();
  return normalized === "$" || normalized === "usd" ? "sum" : "count";
}

export async function createStartup(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const user = await getUser();
  if (!user) redirect("/login");

  let customGoalsRaw: unknown;
  try {
    customGoalsRaw = JSON.parse(String(formData.get("customGoals") ?? "[]"));
  } catch {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const parsed = schema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    breadth: formData.get("breadth"),
    moneyGoal: formData.get("moneyGoal"),
    customerGoal: formData.get("customerGoal"),
    customGoals: customGoalsRaw,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check that every field is filled in correctly.",
    };
  }

  const { name, description, breadth, moneyGoal, customerGoal, customGoals } =
    parsed.data;

  const supabase = await createClient();

  const { data: startup, error: startupError } = await supabase
    .from("startups")
    .insert({ owner_id: user.id, name, description, breadth })
    .select("id")
    .single();

  const isFreshInsert = !startupError;

  // 23505 = unique_violation — a startup already exists for this user (e.g.
  // a double submit); fall through and use the existing row instead of
  // erroring.
  if (startupError && startupError.code !== "23505") {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  let startupId = startup?.id;
  if (!startupId) {
    const { data: existing } = await supabase
      .from("startups")
      .select("id")
      .eq("owner_id", user.id)
      .single();
    startupId = existing?.id;
  }

  if (!startupId) {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const goalsToInsert = [
    {
      kind: "money" as const,
      title: "Revenue goal",
      unit: "$",
      target_value: moneyGoal,
      aggregation: "sum" as const,
    },
    {
      kind: "customers" as const,
      title: "Customer goal",
      unit: "customers",
      target_value: customerGoal,
      aggregation: "count" as const,
    },
    ...customGoals.map((g) => ({
      kind: "custom" as const,
      title: g.title,
      unit: g.unit,
      target_value: g.targetValue,
      aggregation: inferAggregation(g.unit),
    })),
  ];

  const { error: goalsError } = await supabase.from("startup_goals").insert(
    goalsToInsert.map((g) => ({
      ...g,
      startup_id: startupId,
      owner_id: user.id,
    })),
  );

  if (goalsError) {
    // Compensate: don't leave an orphaned startup row with no goals — the
    // unique owner_id constraint would otherwise permanently block this user
    // from ever completing onboarding, since there's no delete-startup UI.
    // Only safe to do when THIS request created the row.
    if (isFreshInsert) {
      await supabase.from("startups").delete().eq("id", startupId);
    }
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const { items, source } = await generateChecklist({
    name,
    description,
    breadth,
    goals: goalsToInsert.map((g) => ({
      title: g.title,
      unit: g.unit,
      targetValue: g.target_value,
    })),
  });

  await supabase.from("checklist_items").insert(
    items.map((item, i) => ({
      startup_id: startupId,
      owner_id: user.id,
      position: i,
      title: item.title,
      detail: item.detail ?? null,
      source,
    })),
  );

  redirect("/dashboard");
}
