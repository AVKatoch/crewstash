import { createClient } from "~/lib/supabase/server";

export const FALLBACK_CHECKLIST = [
  { title: "Write a one-sentence problem statement" },
  { title: "List 10 people who have this problem" },
  { title: "Run 5 customer discovery interviews" },
  { title: "Publish a landing page describing the solution" },
  { title: "Set up a way to collect signups or pre-orders" },
  { title: "Define what validated success looks like for this idea" },
];

/**
 * Self-healing fallback: if a startup somehow ends up with zero checklist
 * items (e.g. the insert failed after generation during onboarding), fill in
 * the generic template rather than calling the LLM again on every dashboard
 * load.
 */
export async function ensureChecklist(startupId: string, ownerId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("checklist_items")
    .select("id", { count: "exact", head: true })
    .eq("startup_id", startupId);

  if (count && count > 0) return;

  await supabase.from("checklist_items").insert(
    FALLBACK_CHECKLIST.map((item, i) => ({
      startup_id: startupId,
      owner_id: ownerId,
      position: i,
      title: item.title,
      source: "fallback" as const,
    })),
  );
}
