import { Resend } from "resend";
import { env } from "~/env";
import type { Startup } from "~/lib/startup";
import { createClient } from "~/lib/supabase/server";

const LOW_RUNWAY_THRESHOLD_MONTHS = 6;

/**
 * Checked whenever cash balance or spend categories change (there's no
 * background job runner in this app, so this is reactive rather than a true
 * 24/7 watcher). Sends at most one email per "crossing" below the threshold
 * — low_runway_notified_at is cleared once runway recovers, so a future dip
 * re-triggers a fresh notification instead of staying silent forever.
 */
export async function checkLowRunwayAndNotify(
  startup: Pick<
    Startup,
    "id" | "owner_id" | "name" | "notify_low_runway" | "low_runway_notified_at"
  >,
  runwayMonths: number | null,
  userEmail: string | undefined,
) {
  if (!startup.notify_low_runway) return;

  const supabase = await createClient();
  const isLow =
    runwayMonths != null && runwayMonths < LOW_RUNWAY_THRESHOLD_MONTHS;

  if (!isLow) {
    if (startup.low_runway_notified_at) {
      await supabase
        .from("startups")
        .update({ low_runway_notified_at: null })
        .eq("id", startup.id);
    }
    return;
  }

  if (startup.low_runway_notified_at) return; // already notified for this dip
  if (!userEmail || !env.RESEND_API_KEY) return;

  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Crewstash <hello@trycrewstash.com>",
    to: userEmail,
    subject: `${startup.name}: runway is under ${LOW_RUNWAY_THRESHOLD_MONTHS} months`,
    text: `Your projected runway for ${startup.name} just dropped to ${runwayMonths?.toFixed(1)} months, based on your capital and planned spend.\n\nReview your categories or capital on the Crewstash dashboard: https://trycrewstash.com/dashboard\n\n— Crewstash`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#18181b;">
        <p style="font-weight:700;font-size:18px;margin:0 0 24px;">Crewstash</p>
        <h1 style="font-size:20px;font-weight:700;margin:0 0 16px;">Runway alert for ${startup.name}</h1>
        <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
          Your projected runway just dropped to <strong>${runwayMonths?.toFixed(1)} months</strong>,
          based on your capital and planned spend.
        </p>
        <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px;">
          <a href="https://trycrewstash.com/dashboard" style="color:#2563eb;">Review your model on Crewstash</a>
        </p>
        <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0;">— Crewstash</p>
      </div>
    `,
  });

  if (error) {
    console.error("low-runway notification email failed", error);
    return;
  }

  await supabase
    .from("startups")
    .update({ low_runway_notified_at: new Date().toISOString() })
    .eq("id", startup.id);
}

/**
 * Pure send — unlike checkLowRunwayAndNotify, this takes already-computed
 * figures instead of querying the DB itself, since the weekly cron route
 * fetches every eligible startup with a service-role client up front rather
 * than one request-scoped client per startup.
 */
export async function sendWeeklyDigestEmail(params: {
  userEmail: string;
  startupName: string;
  cashBalance: number;
  burn: number;
  runwayMonths: number | null;
  checklistDone: number;
  checklistTotal: number;
}) {
  if (!env.RESEND_API_KEY) return { skipped: true as const };

  const {
    userEmail,
    startupName,
    cashBalance,
    burn,
    runwayMonths,
    checklistDone,
    checklistTotal,
  } = params;

  const runwayLine =
    runwayMonths == null
      ? "Your cash is growing, not shrinking — no runway limit at your current pace."
      : `At your current burn, that gives you about ${runwayMonths.toFixed(1)} months of runway.`;

  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Crewstash <hello@trycrewstash.com>",
    to: userEmail,
    subject: `${startupName}: your weekly runway digest`,
    text: `${startupName}\n\nCash on hand: $${cashBalance.toLocaleString()}\nMonthly burn: $${burn.toLocaleString()}\n${runwayLine}\nSetup checklist: ${checklistDone}/${checklistTotal} complete\n\nOpen your dashboard: https://trycrewstash.com/dashboard\n\n— Crewstash\n\nTurn this off anytime in Settings.`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#18181b;">
        <p style="font-weight:700;font-size:18px;margin:0 0 24px;">Crewstash</p>
        <h1 style="font-size:20px;font-weight:700;margin:0 0 16px;">Weekly digest for ${startupName}</h1>
        <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
          <tr>
            <td style="padding:8px 0;color:#71717a;font-size:14px;">Cash on hand</td>
            <td style="padding:8px 0;text-align:right;font-size:14px;font-weight:600;">$${cashBalance.toLocaleString()}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#71717a;font-size:14px;border-top:1px solid #e4e4e7;">Monthly burn</td>
            <td style="padding:8px 0;text-align:right;font-size:14px;font-weight:600;border-top:1px solid #e4e4e7;">$${burn.toLocaleString()}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#71717a;font-size:14px;border-top:1px solid #e4e4e7;">Setup checklist</td>
            <td style="padding:8px 0;text-align:right;font-size:14px;font-weight:600;border-top:1px solid #e4e4e7;">${checklistDone}/${checklistTotal} done</td>
          </tr>
        </table>
        <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px;">${runwayLine}</p>
        <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 24px;">
          <a href="https://trycrewstash.com/dashboard" style="color:#2563eb;">Open your dashboard</a>
        </p>
        <p style="font-size:13px;color:#71717a;margin:0;">
          — Crewstash · <a href="https://trycrewstash.com/dashboard/settings" style="color:#71717a;">Turn off weekly emails</a>
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("weekly digest email failed", userEmail, error);
    return { skipped: false as const, error };
  }
  return { skipped: false as const, error: null };
}

const ADMIN_EMAIL = "avkpyxl@gmail.com";

export async function notifyFeatureRequest(
  userEmail: string,
  startupName: string | null,
  message: string,
) {
  if (!env.RESEND_API_KEY) return;

  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: "Crewstash <hello@trycrewstash.com>",
    to: ADMIN_EMAIL,
    subject: `Feature request from ${userEmail}${startupName ? ` (${startupName})` : ""}`,
    text: `${message}\n\n— ${userEmail}${startupName ? ` (${startupName})` : ""}`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#18181b;">
        <p style="font-weight:700;font-size:18px;margin:0 0 24px;">Crewstash</p>
        <h1 style="font-size:20px;font-weight:700;margin:0 0 16px;">New feature request</h1>
        <p style="font-size:15px;line-height:1.6;color:#3f3f46;margin:0 0 16px;white-space:pre-wrap;">${message}</p>
        <p style="font-size:13px;color:#71717a;margin:0;">From ${userEmail}${startupName ? ` — ${startupName}` : ""}</p>
      </div>
    `,
  });

  if (error) {
    console.error("feature request notification email failed", error);
  }
}
