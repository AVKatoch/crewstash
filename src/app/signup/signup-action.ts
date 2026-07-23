"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkRateLimit, getClientIp, RATE_LIMITS } from "~/lib/rate-limit";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(6).max(200),
});

export type SignupState =
  | { status: "idle" }
  | { status: "check-email" }
  | { status: "error"; message: string };

export async function signUp(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter a valid email and a password of at least 6 characters.",
    };
  }

  const ip = await getClientIp();
  const { allowed } = await checkRateLimit(`signup:${ip}`, RATE_LIMITS.auth);
  if (!allowed) {
    return {
      status: "error",
      message: "Too many attempts. Try again in a few minutes.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  if (data.session) {
    redirect("/onboarding");
  }

  return { status: "check-email" };
}
