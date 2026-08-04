"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { setActiveStartupCookie } from "~/lib/startup";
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

  if (startupError || !startup) {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const startupId = startup.id;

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

    if (categoriesError) {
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

  // Make the newly created startup the active one — matters once a user
  // owns more than one, so they land on the startup they just made.
  await setActiveStartupCookie(startupId);

  redirect("/onboarding/assessment");
}
