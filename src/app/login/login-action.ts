"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getUserStartup } from "~/lib/startup";
import { createClient } from "~/lib/supabase/server";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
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

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { status: "error", message: "Invalid email or password." };
  }

  const startup = await getUserStartup(data.user.id);
  redirect(startup ? "/dashboard" : "/onboarding");
}
