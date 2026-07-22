"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkLowRunwayAndNotify } from "~/lib/notifications";
import { computeBurn, computeRunwayMonths } from "~/lib/runway";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

export type CategoryActionState =
  | { status: "idle" }
  | { status: "error"; message: string };

const addSchema = z.object({
  name: z.string().min(1).max(60),
  monthlyAmount: z.coerce.number().min(0),
  kind: z.enum(["spend", "revenue"]),
});

async function recheckRunway(startupId: string, cashBalance: number) {
  const user = await getUser();
  if (!user) return;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return;

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("spend_categories")
    .select("*")
    .eq("startup_id", startupId);

  const burn = computeBurn(categories ?? []);
  const runwayMonths = computeRunwayMonths(cashBalance, burn);
  await checkLowRunwayAndNotify(access.startup, runwayMonths, user.email);
}

export async function addCategory(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return { status: "error", message: "No startup found." };
  if (access.role === "viewer") {
    return { status: "error", message: "You have view-only access." };
  }
  const { startup } = access;

  const parsed = addSchema.safeParse({
    name: formData.get("name"),
    monthlyAmount: formData.get("monthlyAmount"),
    kind: formData.get("kind") || "spend",
  });
  if (!parsed.success) {
    return { status: "error", message: "Enter a name and a monthly amount." };
  }

  const supabase = await createClient();
  const { count } = await supabase
    .from("spend_categories")
    .select("id", { count: "exact", head: true })
    .eq("startup_id", startup.id);

  const { error } = await supabase.from("spend_categories").insert({
    startup_id: startup.id,
    owner_id: startup.owner_id,
    name: parsed.data.name,
    monthly_amount: parsed.data.monthlyAmount,
    kind: parsed.data.kind,
    position: count ?? 0,
  });
  if (error) return { status: "error", message: "Could not add category." };

  const noun = parsed.data.kind === "revenue" ? "revenue source" : "category";
  await supabase.from("activity_log").insert({
    startup_id: startup.id,
    owner_id: startup.owner_id,
    message: `Added ${noun}: ${parsed.data.name} ($${parsed.data.monthlyAmount.toLocaleString()}/month)`,
  });

  await recheckRunway(startup.id, startup.cash_balance);
  revalidatePath("/dashboard", "layout");
  return { status: "idle" };
}

const updateSchema = z.object({
  id: z.string().uuid(),
  monthlyAmount: z.coerce.number().min(0),
});

export async function updateCategoryAmount(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const user = await getUser();
  if (!user) return { status: "error", message: "Not signed in." };
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return { status: "error", message: "No startup found." };
  if (access.role === "viewer") {
    return { status: "error", message: "You have view-only access." };
  }
  const { startup } = access;

  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    monthlyAmount: formData.get("monthlyAmount"),
  });
  if (!parsed.success) return { status: "error", message: "Invalid amount." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("spend_categories")
    .update({ monthly_amount: parsed.data.monthlyAmount })
    .eq("id", parsed.data.id)
    .eq("startup_id", startup.id);
  if (error) return { status: "error", message: "Could not update." };

  await recheckRunway(startup.id, startup.cash_balance);
  revalidatePath("/dashboard", "layout");
  return { status: "idle" };
}

export async function removeCategory(categoryId: string) {
  const user = await getUser();
  if (!user) return;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access || access.role === "viewer") return;
  const { startup } = access;

  const supabase = await createClient();
  await supabase
    .from("spend_categories")
    .delete()
    .eq("id", categoryId)
    .eq("startup_id", startup.id);

  await recheckRunway(startup.id, startup.cash_balance);
  revalidatePath("/dashboard", "layout");
}
