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
    const { error: sendError } = await resend.emails.send({
      from: "crewstash <hello@trycrewstash.com>",
      to: email,
      subject: "You're on the list",
      text: "Thanks for joining the crewstash waitlist.\n\nWe're building a way for founders to validate a startup idea before writing a line of code. We'll email you the moment we launch.\n\n— The crewstash team",
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#18181b;">
          <p style="font-weight:700;font-size:18px;margin:0 0 24px;">crewstash</p>
          <h1 style="font-size:22px;font-weight:700;margin:0 0 16px;">You're on the list.</h1>
          <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
            Thanks for joining the crewstash waitlist. We're building a way for founders
            to validate a startup idea before writing a line of code.
          </p>
          <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px;">
            We'll email you the moment we launch.
          </p>
          <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0;">— The crewstash team</p>
        </div>
      `,
    });
    if (sendError)
      console.error("waitlist confirmation email failed", sendError);
  });

  return { status: "success" };
}
