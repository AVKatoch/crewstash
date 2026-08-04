import Link from "next/link";
import { MultiScenarioChart } from "~/components/dashboard/multi-scenario-chart";
import { Button } from "~/components/ui/button";

const COLORS = ["#F5A623", "#60a5fa", "#f472b6", "#22c55e", "#a78bfa"];

interface ScenarioForBaseline {
  id: string;
  name: string;
  forecast: { month: string; value: number }[];
}

export function MultiScenarioForecast({
  isPro,
  baseForecast,
  scenarios,
}: {
  isPro: boolean;
  baseForecast: { month: string; base: number }[];
  scenarios: ScenarioForBaseline[];
}) {
  if (!isPro) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-8 text-center">
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          See every saved scenario's cash trajectory plotted together over the
          full forecast window — not just the endpoint. Available on Crewstash
          Pro.
        </p>
        <Button asChild size="sm">
          <Link href="/dashboard/advanced">Upgrade to Pro</Link>
        </Button>
      </div>
    );
  }

  if (scenarios.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
        Save a scenario below to see its cash trajectory plotted against your
        base case here.
      </div>
    );
  }

  const series = [
    {
      id: "base",
      label: "Base case",
      color: "#9c97a8",
      points: baseForecast.map((p) => ({
        month: p.month,
        value: p.base,
      })),
    },
    ...scenarios.map((s, i) => ({
      id: s.id,
      label: s.name,
      color: COLORS[i % COLORS.length] ?? "#F5A623",
      points: s.forecast,
    })),
  ];

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
      <MultiScenarioChart series={series} />
    </div>
  );
}
