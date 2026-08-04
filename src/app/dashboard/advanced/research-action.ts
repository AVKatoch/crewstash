"use server";

import { gateway, generateText, isStepCount } from "ai";
import { z } from "zod";
import { aiGatewayConfigured, GATEWAY_MODEL } from "~/lib/ai-gateway";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getAccessibleStartup } from "~/lib/startup";
import { getSubscription, isPro } from "~/lib/subscription";
import { getUser } from "~/lib/supabase/auth";

export interface MarketResearchResult {
  text: string;
  sources: { title: string; url: string }[];
}

const FALLBACK: MarketResearchResult = {
  text:
    "Market research isn't available right now. Try again in a few minutes, " +
    "or check the Model page for how your own numbers are trending.",
  sources: [],
};

const NOT_PRO: MarketResearchResult = {
  text: "Market research with live web search is a Crewstash Pro feature.",
  sources: [],
};

const RATE_LIMITED: MarketResearchResult = {
  text: "You've run a lot of research this hour — try again later.",
  sources: [],
};

const questionSchema = z.string().max(500).optional();

export async function researchMarket(
  question?: string,
): Promise<MarketResearchResult> {
  const user = await getUser();
  if (!user) return FALLBACK;

  const parsedQuestion = questionSchema.safeParse(question);
  if (!parsedQuestion.success) return FALLBACK;

  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return FALLBACK;
  const { startup } = access;

  const subscription = await getSubscription(startup.owner_id);
  if (!isPro(subscription)) return NOT_PRO;

  if (!aiGatewayConfigured()) return FALLBACK;

  const { allowed } = await checkRateLimit(
    `research:${user.id}`,
    RATE_LIMITS.ai,
  );
  if (!allowed) return RATE_LIMITED;

  try {
    const focus =
      parsedQuestion.data?.trim() ||
      "What's the best outcome I should be aiming for in this market right now?";

    const result = await generateText({
      model: GATEWAY_MODEL,
      stopWhen: isStepCount(4),
      tools: {
        web_search: gateway.tools.perplexitySearch({ maxResults: 5 }),
      },
      system:
        "You are Crewstash AI's market research advisor. Use the web_search " +
        "tool to find current, real information about the founder's market " +
        "before answering — don't rely on prior knowledge alone for anything " +
        "time-sensitive (competitors, market size, trends, pricing norms). " +
        "Reply in 4-6 sentences: concrete, specific, and grounded in what you " +
        "found, not generic startup advice.",
      prompt:
        `Startup: ${startup.name}\n` +
        `Description: ${startup.description}\n` +
        `Industry: ${startup.industry ?? "unspecified"}\n` +
        `Funding stage: ${startup.funding_stage ?? "unspecified"}\n\n` +
        `Founder's question: ${focus}`,
    });

    const sources = result.toolResults
      .flatMap((call) => {
        const output = call.output;
        if (
          output &&
          typeof output === "object" &&
          "results" in output &&
          Array.isArray(output.results)
        ) {
          return output.results as { title: string; url: string }[];
        }
        return [];
      })
      .slice(0, 5)
      .map((r) => ({ title: r.title, url: r.url }));

    return { text: result.text || FALLBACK.text, sources };
  } catch (err) {
    console.error("market research failed", err);
    return FALLBACK;
  }
}
