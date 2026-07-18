import { Checklist } from "~/components/dashboard/checklist";
import { GoalsSummary } from "~/components/dashboard/goals-summary";
import { SignalForm } from "~/components/dashboard/signal-form";
import { SignalHistory } from "~/components/dashboard/signal-history";
import { ensureChecklist } from "~/lib/checklist";
import { computeGoalProgress } from "~/lib/scoring";
import { getUserStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) return null; // layout already redirects
  const startup = await getUserStartup(user.id);
  if (!startup) return null; // layout already redirects

  await ensureChecklist(startup.id, user.id);

  const supabase = await createClient();
  const [{ data: goals }, { data: checklistItems }, { data: signals }] =
    await Promise.all([
      supabase
        .from("startup_goals")
        .select("*")
        .eq("startup_id", startup.id)
        .order("created_at"),
      supabase
        .from("checklist_items")
        .select("*")
        .eq("startup_id", startup.id)
        .order("position"),
      supabase
        .from("signals")
        .select("*")
        .eq("startup_id", startup.id)
        .order("created_at", { ascending: false }),
    ]);

  const goalRows = goals ?? [];
  const signalRows = signals ?? [];
  const progress = goalRows.map((goal) => ({
    goal,
    ...computeGoalProgress(goal, signalRows),
  }));

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {startup.name}
        </h1>
        <p className="text-sm text-muted-foreground">{startup.description}</p>
      </div>

      <GoalsSummary progress={progress} />
      <SignalForm goals={goalRows} />
      <SignalHistory signals={signalRows} goals={goalRows} />
      <Checklist items={checklistItems ?? []} />
    </main>
  );
}
