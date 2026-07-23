"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkRateLimit, getClientIp, RATE_LIMITS } from "~/lib/rate-limit";
import { getUserStartup } from "~/lib/startup";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

export type LoginState =
  | { status: "idle" }
  | { status: "error"; message: string };

export async function signIn(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Enter your email and password." };
  }

  const ip = await getClientIp();
  const { allowed } = await checkRateLimit(`login:${ip}`, RATE_LIMITS.auth);
  if (!allowed) {
    return {
      status: "error",
      message: "Too many attempts. Try again in a few minutes.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { status: "error", message: "Invalid email or password." };
  }

  const startup = await getUserStartup(data.user.id);
  redirect(startup ? "/dashboard" : "/onboarding");
}
