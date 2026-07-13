"use server";

import { after } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { env } from "~/env";
import { createClient } from "~/lib/supabase/server";

const emailSchema = z.string().email();

export type WaitlistState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string };

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { status: "error", message: "Enter a valid email address." };
  }
  const email = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.from("waitlist").insert({ email });

  // 23505 = unique_violation — already joined, treat it as a success.
  if (error && error.code !== "23505") {
    return { status: "error", message: "Something went wrong. Try again." };
  }

  after(async () => {
    if (!env.RESEND_API_KEY) return;
    const resend = new Resend(env.RESEND_API_KEY);
    await resend.emails.send({
      from: "crewstash <onboarding@resend.dev>",
      to: email,
      subject: "You're on the crewstash waitlist",
      text: "Thanks for joining the crewstash waitlist. We'll email you the moment we launch.",
    });
  });

  return { status: "success" };
}
