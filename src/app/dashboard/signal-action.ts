"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({
  goalId: z.string().uuid(),
  amount: z.coerce.number().nonnegative().optional(),
  note: z.string().max(500).optional(),
});

export type SignalState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string };

export async function logSignal(
  _prev: SignalState,
  formData: FormData,
): Promise<SignalState> {
  const user = await getUser();
  if (!user) {
    return { status: "error", message: "You need to sign in again." };
  }

  const startup = await getUserStartup(user.id);
  if (!startup) {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  const rawAmount = formData.get("amount");
  const rawNote = formData.get("note");

  const parsed = schema.safeParse({
    goalId: formData.get("goalId"),
    amount: rawAmount ? rawAmount : undefined,
    note: rawNote ? rawNote : undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: "Pick a goal to log this against." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("signals").insert({
    startup_id: startup.id,
    goal_id: parsed.data.goalId,
    owner_id: user.id,
    amount: parsed.data.amount ?? null,
    note: parsed.data.note ?? null,
  });

  if (error) {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  revalidatePath("/dashboard");
  return { status: "success" };
}
