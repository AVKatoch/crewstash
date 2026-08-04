import { ActivityFeed } from "~/components/dashboard/activity-feed";
import { CashChart } from "~/components/dashboard/cash-chart";
import { Checklist } from "~/components/dashboard/checklist";
import { InsightCards } from "~/components/dashboard/insight-cards";
import { StatCard } from "~/components/dashboard/stat-card";
import { getDashboardData } from "~/lib/dashboard-data";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

const VERDICT_LABELS = {
  promising: "Promising",
  needs_validation: "Needs validation",
  high_risk: "High risk",
} as const;

const VERDICT_STYLES = {
  promising: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600",
  needs_validation: "border-amber-500/30 bg-amber-500/10 text-amber-600",
  high_risk: "border-red-500/30 bg-red-500/10 text-red-600",
} as const;

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) return null; // layout already redirects
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return null; // layout already redirects
  const { startup, role } = access;

  const {
    burn,
    runwayMonths,
    confidence,
    forecast,
    insights,
    activity,
    checklist,
  } = await getDashboardData(startup);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Home
        </h1>
        <p className="text-sm text-muted-foreground">
          Your next 6 months, based on your starting capital and planned spend.
        </p>
      </div>

      {startup.viability_verdict && (
        <div
          className={`flex flex-col gap-1 rounded-lg border p-4 text-sm ${VERDICT_STYLES[startup.viability_verdict]}`}
        >
          <span className="font-semibold">
            Idea assessment: {VERDICT_LABELS[startup.viability_verdict]}
          </span>
          {startup.viability_summary && (
            <span>{startup.viability_summary}</span>
          )}
          <span className="text-xs opacity-70">
            Based on your own answers, not independent research.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Current cash"
          value={`$${startup.cash_balance.toLocaleString()}`}
        />
        <StatCard
          label="Projected runway"
          value={
            runwayMonths == null ? "∞" : `${runwayMonths.toFixed(1)} months`
          }
        />
        <StatCard label="Monthly burn" value={`$${burn.toLocaleString()}`} />
        <StatCard label="Model confidence" value={`${confidence}%`} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Cash balance forecast</h2>
        <CashChart forecast={forecast} />
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-foreground">
          Scenario insights
        </h2>
        <InsightCards insights={insights} />
      </div>

      <Checklist items={checklist} readOnly={role === "viewer"} />

      <ActivityFeed activity={activity} />
    </div>
  );
}
