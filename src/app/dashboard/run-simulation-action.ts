"use server";

import { generateText } from "ai";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { aiGatewayConfigured, GATEWAY_MODEL } from "~/lib/ai-gateway";
import { getDashboardData } from "~/lib/dashboard-data";
import { checkLowRunwayAndNotify } from "~/lib/notifications";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import {
  computeBurn,
  computeConfidence,
  computeRunwayMonths,
} from "~/lib/runway";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import { money } from "~/lib/validation";

function fallbackInsight(
  runwayMonths: number | null,
  burn: number,
  confidence: number,
) {
  if (runwayMonths == null) {
    return `Ran simulation — no burn detected, runway is effectively infinite at $${burn.toLocaleString()}/mo.`;
  }
  return `Ran simulation — ${runwayMonths.toFixed(1)} months of runway at $${burn.toLocaleString()}/mo burn (${confidence}% model confidence).`;
}

async function generateInsight(
  startupName: string,
  runwayMonths: number | null,
  burn: number,
  confidence: number,
  cashBalance: number,
  categories: { name: string; monthly_amount: number }[],
) {
  const fallback = fallbackInsight(runwayMonths, burn, confidence);
  if (!aiGatewayConfigured()) return fallback;

  try {
    const { text: reply } = await generateText({
      model: GATEWAY_MODEL,
      system:
        "You write a single, concise activity-log line (max 160 characters, no markdown) " +
        "summarizing a founder's cash runway simulation run. Be specific and honest about " +
        "risk, referencing the actual numbers given.",
      messages: [
        {
          role: "user",
          content: `Startup: ${startupName}. Cash: $${cashBalance.toLocaleString()}. Monthly burn: $${burn.toLocaleString()}. Runway: ${
            runwayMonths == null
              ? "infinite"
              : `${runwayMonths.toFixed(1)} months`
          }. Confidence: ${confidence}%. Categories: ${categories
            .map((c) => `${c.name} ($${c.monthly_amount}/mo)`)
            .join(", ")}.`,
        },
      ],
    });
    const text = reply.trim();
    return text.length > 0 ? text.slice(0, 240) : fallback;
  } catch (err) {
    console.error("simulation insight generation failed", err);
    return fallback;
  }
}

const amountSchema = money();

/**
 * Called from the interactive simulate slider once a founder settles on an
 * amount they're actually willing to invest. Commits it as the startup's
 * real starting capital (same effect as editing it in Settings) so the rest
 * of the app — Home, Model, low-runway emails — reflects it immediately.
 */
export async function commitSimulatedCapital(rawAmount: number) {
  const user = await getUser();
  if (!user) return;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access || access.role === "viewer") return;
  const { startup } = access;

  const parsedAmount = amountSchema.safeParse(rawAmount);
  if (!parsedAmount.success) return;
  const amount = parsedAmount.data;

  const { allowed } = await checkRateLimit(
    `run-simulation:${user.id}`,
    RATE_LIMITS.ai,
  );
  if (!allowed) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("startups")
    .update({ cash_balance: amount })
    .eq("id", startup.id);
  if (error) return;

  const { categories } = await getDashboardData(startup);
  const burn = computeBurn(categories);
  const runwayMonths = computeRunwayMonths(amount, burn);
  const confidence = computeConfidence(categories, amount);

  const message = await generateInsight(
    startup.name,
    runwayMonths,
    burn,
    confidence,
    amount,
    categories,
  );

  await Promise.all([
    supabase.from("activity_log").insert({
      startup_id: startup.id,
      owner_id: startup.owner_id,
      message,
    }),
    supabase.from("cash_snapshots").insert({
      startup_id: startup.id,
      owner_id: startup.owner_id,
      cash_balance: amount,
    }),
  ]);

  await checkLowRunwayAndNotify(startup, runwayMonths, user.email);

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}
