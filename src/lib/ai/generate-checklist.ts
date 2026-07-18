import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { env } from "~/env";
import { FALLBACK_CHECKLIST } from "~/lib/checklist";

const checklistSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().min(1).max(200),
        detail: z.string().max(1000).optional(),
      }),
    )
    .min(3)
    .max(8),
});

const CHECKLIST_TOOL = {
  name: "return_checklist",
  description: "Return the personalized startup validation checklist.",
  input_schema: {
    type: "object" as const,
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            detail: { type: "string" },
          },
          required: ["title", "detail"],
        },
      },
    },
    required: ["items"],
  },
};

export interface GenerateChecklistInput {
  name: string;
  description: string;
  breadth: string;
  goals: { title: string; unit: string; targetValue: number }[];
}

export interface GenerateChecklistResult {
  items: { title: string; detail?: string }[];
  source: "ai" | "fallback";
}

export async function generateChecklist(
  input: GenerateChecklistInput,
): Promise<GenerateChecklistResult> {
  if (!env.ANTHROPIC_API_KEY) {
    return { items: FALLBACK_CHECKLIST, source: "fallback" };
  }

  try {
    const anthropic = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1500,
      system:
        "You are a startup advisor. Given a founder's startup profile and goals, " +
        "return a personalized checklist of 5-8 concrete, actionable setup and " +
        "validation steps, ordered by what to do first. Call the return_checklist " +
        "tool with your answer.",
      messages: [{ role: "user", content: JSON.stringify(input) }],
      tools: [CHECKLIST_TOOL],
      tool_choice: { type: "tool", name: "return_checklist" },
    });

    const toolUse = message.content.find(
      (block) => block.type === "tool_use" && block.name === "return_checklist",
    );
    if (toolUse?.type !== "tool_use")
      throw new Error("no tool_use block in response");

    const parsed = checklistSchema.parse(toolUse.input);
    return { items: parsed.items, source: "ai" };
  } catch (err) {
    console.error("checklist generation failed, using fallback", err);
    return { items: FALLBACK_CHECKLIST, source: "fallback" };
  }
}
