import { ActivityFeed } from "~/components/dashboard/activity-feed";
import { CashHistoryChart } from "~/components/dashboard/cash-history-chart";
import { InsightCards } from "~/components/dashboard/insight-cards";
import { StatCard } from "~/components/dashboard/stat-card";
import { getDashboardData } from "~/lib/dashboard-data";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function InsightsPage() {
  const user = await getUser();
  if (!user) return null;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return null;
  const { startup } = access;

  const { insights, confidence, runwayMonths, activity, snapshots } =
    await getDashboardData(startup);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Insights
        </h1>
        <p className="text-sm text-muted-foreground">
          What-if scenarios and actual cash trend, computed from your current
          categories and saved balances.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard
          label="Projected runway"
          value={
            runwayMonths == null ? "∞" : `${runwayMonths.toFixed(1)} months`
          }
        />
        <StatCard label="Model confidence" value={`${confidence}%`} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">
          Actual cash balance over time
        </h2>
        <CashHistoryChart snapshots={snapshots} />
      </div>

      <InsightCards insights={insights} />
      <ActivityFeed activity={activity} />
    </div>
  );
}
