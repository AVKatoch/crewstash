"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkLowRunwayAndNotify } from "~/lib/notifications";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { computeBurn, computeRunwayMonths } from "~/lib/runway";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import { money } from "~/lib/validation";

const schema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(2000),
  cashBalance: money(),
  industry: z.string().max(80).optional(),
  fundingStage: z.string().max(40).optional(),
  fiscalStartMonth: z.coerce.number().int().min(1).max(12),
  scenarioMode: z.enum(["base", "conservative", "growth"]),
  includeContractorSpend: z.coerce.boolean(),
  includePlannedHires: z.coerce.boolean(),
  conservativeHiring: z.coerce.boolean(),
  notifyLowRunway: z.coerce.boolean(),
  notifyWeeklyDigest: z.coerce.boolean(),
});

export type SettingsState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success" };

export async function updateStartup(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return { status: "error", message: "No startup found." };
  if (access.role === "viewer") {
    return { status: "error", message: "You have view-only access." };
  }
  const { startup } = access;

  const parsed = schema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    cashBalance: formData.get("cashBalance"),
    industry: formData.get("industry") || undefined,
    fundingStage: formData.get("fundingStage") || undefined,
    fiscalStartMonth: formData.get("fiscalStartMonth"),
    scenarioMode: formData.get("scenarioMode"),
    includeContractorSpend: formData.get("includeContractorSpend") === "on",
    includePlannedHires: formData.get("includePlannedHires") === "on",
    conservativeHiring: formData.get("conservativeHiring") === "on",
    notifyLowRunway: formData.get("notifyLowRunway") === "on",
    notifyWeeklyDigest: formData.get("notifyWeeklyDigest") === "on",
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the fields and try again." };
  }

  const { allowed } = await checkRateLimit(
    `settings:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many changes. Try again in a few minutes.",
    };
  }

  const supabase = await createClient();
  const cashBalanceChanged = parsed.data.cashBalance !== startup.cash_balance;

  const { error } = await supabase
    .from("startups")
    .update({
      name: parsed.data.name,
      description: parsed.data.description,
      cash_balance: parsed.data.cashBalance,
      industry: parsed.data.industry ?? null,
      funding_stage: parsed.data.fundingStage ?? null,
      fiscal_start_month: parsed.data.fiscalStartMonth,
      scenario_mode: parsed.data.scenarioMode,
      include_contractor_spend: parsed.data.includeContractorSpend,
      include_planned_hires: parsed.data.includePlannedHires,
      conservative_hiring: parsed.data.conservativeHiring,
      notify_low_runway: parsed.data.notifyLowRunway,
      notify_weekly_digest: parsed.data.notifyWeeklyDigest,
    })
    .eq("id", startup.id);

  if (error) return { status: "error", message: "Could not save changes." };

  if (cashBalanceChanged) {
    await Promise.all([
      supabase.from("activity_log").insert({
        startup_id: startup.id,
        owner_id: startup.owner_id,
        message: `Updated starting capital to $${parsed.data.cashBalance.toLocaleString()}`,
      }),
      supabase.from("cash_snapshots").insert({
        startup_id: startup.id,
        owner_id: startup.owner_id,
        cash_balance: parsed.data.cashBalance,
      }),
    ]);

    const { data: categories } = await supabase
      .from("spend_categories")
      .select("*")
      .eq("startup_id", startup.id);
    const burn = computeBurn(categories ?? []);
    const runwayMonths = computeRunwayMonths(parsed.data.cashBalance, burn);
    await checkLowRunwayAndNotify(startup, runwayMonths, user.email);
  }

  revalidatePath("/dashboard", "layout");
  return { status: "success" };
}
