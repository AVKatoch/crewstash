"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import { money } from "~/lib/validation";

const categorySchema = z.object({
  name: z.string().min(1).max(60),
  monthlyAmount: money(),
});

const schema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(2000),
  cashBalance: money(),
  categories: z.array(categorySchema).max(20),
});

export type OnboardingState =
  | { status: "idle" }
  | { status: "error"; message: string };

export async function createStartup(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const user = await getUser();
  if (!user) redirect("/login");

  const categoriesField = String(formData.get("categories") ?? "[]");
  if (categoriesField.length > 20_000) {
    return { status: "error", message: "Something went wrong. Try again." };
  }
  let categoriesRaw: unknown;
  try {
    categoriesRaw = JSON.parse(categoriesField);
  } catch {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const parsed = schema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    cashBalance: formData.get("cashBalance"),
    categories: categoriesRaw,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check that every field is filled in correctly.",
    };
  }

  const { allowed } = await checkRateLimit(
    `onboarding:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many attempts. Try again in a few minutes.",
    };
  }

  const { name, description, cashBalance, categories } = parsed.data;

  const supabase = await createClient();

  const { data: startup, error: startupError } = await supabase
    .from("startups")
    .insert({
      owner_id: user.id,
      name,
      description,
      cash_balance: cashBalance,
    })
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

  if (categories.length > 0) {
    const { error: categoriesError } = await supabase
      .from("spend_categories")
      .insert(
        categories.map((c, i) => ({
          startup_id: startupId,
          owner_id: user.id,
          name: c.name,
          monthly_amount: c.monthlyAmount,
          position: i,
        })),
      );

    // Only safe to compensate when THIS request created the startup row —
    // otherwise we'd delete a startup that already existed before this call.
    if (categoriesError && isFreshInsert) {
      await supabase.from("startups").delete().eq("id", startupId);
      return { status: "error", message: "Something went wrong. Try again." };
    }
  }

  await Promise.all([
    supabase.from("activity_log").insert({
      startup_id: startupId,
      owner_id: user.id,
      message: "Startup created and simulation initialized",
    }),
    supabase.from("cash_snapshots").insert({
      startup_id: startupId,
      owner_id: user.id,
      cash_balance: cashBalance,
    }),
  ]);

  redirect("/onboarding/assessment");
}
