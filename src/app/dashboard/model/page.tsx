import Link from "next/link";
import { ActivityFeed } from "~/components/dashboard/activity-feed";
import { CashChart } from "~/components/dashboard/cash-chart";
import { ExportModelButton } from "~/components/dashboard/export-model-button";
import { InsightCards } from "~/components/dashboard/insight-cards";
import { InvestorExportButton } from "~/components/dashboard/investor-export-button";
import { MultiScenarioForecast } from "~/components/dashboard/multi-scenario-forecast";
import { RerunButton } from "~/components/dashboard/rerun-button";
import { ScenarioManager } from "~/components/dashboard/scenario-manager";
import { ScenarioTable } from "~/components/dashboard/scenario-table";
import { StatCard } from "~/components/dashboard/stat-card";
import { Button } from "~/components/ui/button";
import { getDashboardData } from "~/lib/dashboard-data";
import { getAccessibleStartup } from "~/lib/startup";
import { getSubscription, isPro } from "~/lib/subscription";
import { getUser } from "~/lib/supabase/auth";

export default async function ModelPage() {
  const user = await getUser();
  if (!user) return null;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return null;
  const { startup, role } = access;

  const {
    burn,
    runwayMonths,
    confidence,
    forecast,
    insights,
    categories,
    activity,
    scenarios,
  } = await getDashboardData(startup);

  const subscription = await getSubscription(startup.owner_id);
  const pro = isPro(subscription);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Model
          </h1>
          <p className="text-sm text-muted-foreground">
            Scenario detail for the current 6-month projection and its
            assumptions.
          </p>
        </div>
        <div className="flex gap-2">
          <RerunButton />
          <Button asChild variant="outline">
            <Link href="#compare-scenarios">Compare scenarios</Link>
          </Button>
        </div>
      </div>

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
          Assumptions by category
        </h2>
        <ScenarioTable categories={categories} burn={burn} />
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-foreground">
          What changed in this scenario
        </h2>
        <InsightCards insights={insights} />
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-foreground">Saved scenarios</h2>
        <ScenarioManager
          categories={categories}
          scenarios={scenarios}
          baseBurn={burn}
          baseRunwayMonths={runwayMonths}
          baseConfidence={confidence}
          readOnly={role === "viewer"}
        />
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-foreground">
          Multi-scenario forecast
        </h2>
        <MultiScenarioForecast
          isPro={pro}
          baseForecast={forecast}
          scenarios={scenarios}
        />
      </div>

      <ActivityFeed activity={activity} />

      <div className="flex flex-wrap gap-2">
        <ExportModelButton
          startupName={startup.name}
          cashBalance={startup.cash_balance}
          burn={burn}
          runwayMonths={runwayMonths}
          confidence={confidence}
          categories={categories}
        />
        <InvestorExportButton
          isPro={pro}
          startupName={startup.name}
          cashBalance={startup.cash_balance}
          burn={burn}
          runwayMonths={runwayMonths}
          confidence={confidence}
          categories={categories}
          scenarios={scenarios}
        />
      </div>
    </div>
  );
}
