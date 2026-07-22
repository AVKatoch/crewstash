"use server";

import { revalidatePath } from "next/cache";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

export async function toggleChecklistItem(id: string, completed: boolean) {
  const user = await getUser();
  if (!user) return;

  const supabase = await createClient();
  await supabase.from("checklist_items").update({ completed }).eq("id", id);

  revalidatePath("/dashboard");
}
