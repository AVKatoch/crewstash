"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getUserStartups, setActiveStartupCookie } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

const idSchema = z.string().uuid();

export async function switchStartup(startupId: string) {
  const user = await getUser();
  if (!user) redirect("/login");

  const parsed = idSchema.safeParse(startupId);
  if (!parsed.success) return;

  // Ownership check — never let a user set an arbitrary startup id as
  // "active" for one they don't actually own.
  const owned = await getUserStartups(user.id);
  if (!owned.some((s) => s.id === parsed.data)) return;

  await setActiveStartupCookie(parsed.data);

  redirect("/dashboard");
}
