"use server";

import { generateText } from "ai";
import { z } from "zod";
import { aiGatewayConfigured, GATEWAY_MODEL } from "~/lib/ai-gateway";
import { getDashboardData } from "~/lib/dashboard-data";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export interface AssistantMessage {
  role: "user" | "assistant";
  text: string;
}

const FALLBACK_REPLY =
  "I can't reach the AI assistant right now. In the meantime: check the " +
  "Model page for your current runway and burn breakdown, or add planned " +
  "spend categories so the simulation has more to work with.";

const RATE_LIMITED_REPLY =
  "You've sent a lot of messages in a short time — give it a minute and try again.";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().max(4000),
});
const requestSchema = z.object({
  history: z.array(messageSchema).max(20),
  message: z.string().min(1).max(2000),
});

export async function askAssistant(
  history: AssistantMessage[],
  message: string,
): Promise<string> {
  const user = await getUser();
  if (!user) return FALLBACK_REPLY;

  const parsed = requestSchema.safeParse({ history, message });
  if (!parsed.success) return FALLBACK_REPLY;

  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return FALLBACK_REPLY;
  const { startup } = access;

  if (!aiGatewayConfigured()) return FALLBACK_REPLY;

  const { allowed } = await checkRateLimit(
    `assistant:${user.id}`,
    RATE_LIMITS.ai,
  );
  if (!allowed) return RATE_LIMITED_REPLY;

  try {
    const { burn, runwayMonths, confidence, categories } =
      await getDashboardData(startup);

    const context = {
      startup: {
        name: startup.name,
        description: startup.description,
        industry: startup.industry,
        fundingStage: startup.funding_stage,
        scenarioMode: startup.scenario_mode,
      },
      cashBalance: startup.cash_balance,
      monthlyBurn: burn,
      projectedRunwayMonths: runwayMonths,
      modelConfidence: confidence,
      categories: categories.map((c) => ({
        name: c.name,
        monthlyAmount: c.monthly_amount,
      })),
    };

    const { text } = await generateText({
      model: GATEWAY_MODEL,
      system:
        "You are Crewstash AI, an in-app advisor helping a founder understand " +
        "their startup's cash runway and burn rate. You only know what's in " +
        "the provided context (their cash balance, spend categories, burn, " +
        "and projected runway) plus the conversation so far. Reply in 2-4 " +
        "short sentences: concrete, specific to their numbers, and honest " +
        `about risk rather than falsely reassuring. Context: ${JSON.stringify(context)}`,
      messages: [
        ...history.slice(-8).map((m) => ({
          role: m.role,
          content: m.text,
        })),
        { role: "user" as const, content: message },
      ],
    });

    return text || FALLBACK_REPLY;
  } catch (err) {
    console.error("assistant reply failed", err);
    return FALLBACK_REPLY;
  }
}
