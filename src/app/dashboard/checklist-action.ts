"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({ id: z.string().uuid(), completed: z.boolean() });

export async function toggleChecklistItem(id: string, completed: boolean) {
  const user = await getUser();
  if (!user) return;

  const parsed = schema.safeParse({ id, completed });
  if (!parsed.success) return;

  const { allowed } = await checkRateLimit(
    `checklist:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) return;

  const supabase = await createClient();
  await supabase
    .from("checklist_items")
    .update({ completed: parsed.data.completed })
    .eq("id", parsed.data.id)
    .eq("owner_id", user.id);

  revalidatePath("/dashboard");
}
