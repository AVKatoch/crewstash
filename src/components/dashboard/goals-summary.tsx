import type { Goal, Verdict } from "~/lib/scoring";
import { cn } from "~/lib/utils";

interface GoalProgress {
  goal: Goal;
  raw: number;
  pct: number;
  verdict: Verdict;
}

const TONE_TEXT: Record<Verdict["tone"], string> = {
  good: "text-emerald-600 dark:text-emerald-400",
  warn: "text-amber-600 dark:text-amber-400",
  bad: "text-red-600 dark:text-red-400",
};

const TONE_BAR: Record<Verdict["tone"], string> = {
  good: "bg-emerald-500",
  warn: "bg-amber-500",
  bad: "bg-red-500",
};

export function GoalsSummary({ progress }: { progress: GoalProgress[] }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border p-5">
      <h2 className="font-semibold text-foreground">Goals</h2>
      {progress.length === 0 ? (
        <p className="text-sm text-muted-foreground">No goals yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {progress.map(({ goal, raw, pct, verdict }) => (
            <div key={goal.id}>
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
                <span className="text-sm font-medium text-foreground">
                  {goal.title}
                </span>
                <span
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    TONE_TEXT[verdict.tone],
                  )}
                >
                  {formatValue(raw, goal)} /{" "}
                  {formatValue(goal.target_value, goal)} · {verdict.label}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width]",
                    TONE_BAR[verdict.tone],
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function formatValue(value: number, goal: Goal) {
  if (goal.unit === "$") return `$${value.toLocaleString()}`;
  return `${value.toLocaleString()} ${goal.unit}`;
}
