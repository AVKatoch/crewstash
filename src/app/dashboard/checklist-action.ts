"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({
  id: z.string().uuid(),
  completed: z.boolean(),
});

export async function toggleChecklistItem(id: string, completed: boolean) {
  const parsed = schema.parse({ id, completed });
  const user = await getUser();
  if (!user) return;

  const supabase = await createClient();
  await supabase
    .from("checklist_items")
    .update({ completed: parsed.completed })
    .eq("id", parsed.id)
    .eq("owner_id", user.id);

  revalidatePath("/dashboard");
}
