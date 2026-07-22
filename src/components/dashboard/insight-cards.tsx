import type { ScenarioInsight } from "~/lib/runway";
import { cn } from "~/lib/utils";

export function InsightCards({ insights }: { insights: ScenarioInsight[] }) {
  if (insights.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add spend categories and a cash balance to see scenario insights.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {insights.map((insight) => {
        const positive = insight.deltaMonths >= 0;
        return (
          <div
            key={insight.label}
            className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4"
          >
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-sm",
                positive
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-red-500/15 text-red-500",
              )}
            >
              {positive ? "↑" : "↓"}
            </span>
            <span className="text-sm text-foreground">{insight.label}</span>
            <span
              className={cn(
                "text-sm font-semibold",
                positive ? "text-emerald-500" : "text-red-500",
              )}
            >
              {positive ? "+" : ""}
              {insight.deltaMonths.toFixed(1)} months runway
            </span>
          </div>
        );
      })}
    </div>
  );
}
