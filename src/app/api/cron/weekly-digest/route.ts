import { NextResponse } from "next/server";
import { env } from "~/env";
import { sendWeeklyDigestEmail } from "~/lib/notifications";
import { computeBurn, computeRunwayMonths } from "~/lib/runway";
import { createServiceClient } from "~/lib/supabase/service";

/**
 * Invoked by a Cloudflare Cron Trigger (see workers/entry.js), not by any
 * user request — protected by a shared secret header instead of a session,
 * since there is no signed-in user in this context.
 */
export async function POST(request: Request) {
  if (!env.CRON_SECRET || !env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      "weekly digest cron fired but CRON_SECRET or service role key is not configured",
    );
    return NextResponse.json({ error: "not configured" }, { status: 500 });
  }

  if (request.headers.get("x-cron-secret") !== env.CRON_SECRET) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: startups } = await supabase
    .from("startups")
    .select("id, owner_id, name, cash_balance")
    .eq("notify_weekly_digest", true);

  let sent = 0;
  let failed = 0;

  for (const startup of startups ?? []) {
    const [{ data: user }, { data: categories }, { data: checklist }] =
      await Promise.all([
        supabase.auth.admin.getUserById(startup.owner_id),
        supabase
          .from("spend_categories")
          .select("*")
          .eq("startup_id", startup.id),
        supabase
          .from("checklist_items")
          .select("completed")
          .eq("startup_id", startup.id),
      ]);

    const userEmail = user?.user?.email;
    if (!userEmail) continue;

    const burn = computeBurn(categories ?? []);
    const runwayMonths = computeRunwayMonths(startup.cash_balance, burn);
    const checklistItems = checklist ?? [];

    const result = await sendWeeklyDigestEmail({
      userEmail,
      startupName: startup.name,
      cashBalance: startup.cash_balance,
      burn,
      runwayMonths,
      checklistDone: checklistItems.filter((c) => c.completed).length,
      checklistTotal: checklistItems.length,
    });

    if (result.skipped) break; // no RESEND_API_KEY — retrying the rest won't help
    if (result.error) failed++;
    else sent++;
  }

  return NextResponse.json({ sent, failed });
}
