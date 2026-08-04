"use server";

import { generateObject } from "ai";
import { redirect } from "next/navigation";
import { z } from "zod";
import { aiGatewayConfigured, GATEWAY_MODEL } from "~/lib/ai-gateway";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import {
  fallbackAssessment,
  VIABILITY_QUESTIONS,
  type ViabilityAssessment,
} from "~/lib/viability";

const schema = z.object(
  Object.fromEntries(
    VIABILITY_QUESTIONS.map((q) => [q.id, z.string().max(1000)]),
  ),
);

const aiResultSchema = z.object({
  verdict: z.enum(["promising", "needs_validation", "high_risk"]),
  summary: z.string().min(1).max(1000),
  checklist: z.array(z.string().min(1).max(200)).min(3).max(8),
});

async function generateAssessment(
  startupName: string,
  description: string,
  answers: Record<string, string>,
): Promise<ViabilityAssessment> {
  const fallback = fallbackAssessment(answers);
  if (!aiGatewayConfigured()) return fallback;

  try {
    const qa = VIABILITY_QUESTIONS.map(
      (q) => `Q: ${q.question}\nA: ${answers[q.id] || "(no answer)"}`,
    ).join("\n\n");

    const { object } = await generateObject({
      model: GATEWAY_MODEL,
      schema: aiResultSchema,
      prompt: `Startup: ${startupName}. Description: ${description}\n\n${qa}\n\nBased only on the founder's own self-reported answers above (not any external research — you have none), assess how much evidence of customer validation, competition awareness, willingness to pay, unique advantage, and urgency they've actually shown. Be honest, not falsely encouraging, but be clear in your summary that this reflects their own answers, not independent verification. Give a verdict (promising, needs_validation, or high_risk), a 2-3 sentence summary referencing their actual answers, and a checklist of 4-7 concrete next steps, most important first, specific to this startup and its weakest answers.`,
    });

    const parsed = aiResultSchema.safeParse(object);
    return parsed.success ? parsed.data : fallback;
  } catch (err) {
    console.error("viability assessment generation failed", err);
    return fallback;
  }
}

export type AssessmentState =
  | { status: "idle" }
  | { status: "error"; message: string };

export async function submitAssessment(
  _prev: AssessmentState,
  formData: FormData,
): Promise<AssessmentState> {
  const user = await getUser();
  if (!user) redirect("/login");

  const startup = await getUserStartup(user.id);
  if (!startup) redirect("/onboarding");

  const parsed = schema.safeParse(
    Object.fromEntries(
      VIABILITY_QUESTIONS.map((q) => [q.id, formData.get(q.id) ?? ""]),
    ),
  );
  if (!parsed.success) {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const { allowed } = await checkRateLimit(
    `assessment:${user.id}`,
    RATE_LIMITS.ai,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many attempts. Try again in a few minutes.",
    };
  }

  const assessment = await generateAssessment(
    startup.name,
    startup.description,
    parsed.data,
  );

  const supabase = await createClient();
  const { error } = await supabase
    .from("startups")
    .update({
      viability_verdict: assessment.verdict,
      viability_summary: assessment.summary,
    })
    .eq("id", startup.id);

  if (error) {
    return { status: "error", message: "Could not save your assessment." };
  }

  await Promise.all([
    supabase.from("checklist_items").insert(
      assessment.checklist.map((title, i) => ({
        startup_id: startup.id,
        owner_id: user.id,
        position: i,
        title,
      })),
    ),
    supabase.from("activity_log").insert({
      startup_id: startup.id,
      owner_id: user.id,
      message: `Viability assessment complete: ${assessment.verdict.replace("_", " ")}`,
    }),
  ]);

  redirect("/dashboard");
}
