export interface Goal {
  id: string;
  kind: "money" | "customers" | "custom";
  title: string;
  unit: string;
  target_value: number;
  aggregation: "count" | "sum";
}

export interface SignalRow {
  goal_id: string;
  amount: number | null;
}

export interface Verdict {
  label: string;
  tone: "good" | "warn" | "bad";
}

// Same 70%/40% thresholds as the landing page's demo widget
// (src/components/landing/validation-widget.tsx), now computed from real data.
export function verdictFor(pct: number): Verdict {
  if (pct >= 70) return { label: "Build it", tone: "good" };
  if (pct >= 40) return { label: "Keep testing", tone: "warn" };
  return { label: "Weak signal", tone: "bad" };
}

export function computeGoalProgress(goal: Goal, signals: SignalRow[]) {
  const goalSignals = signals.filter((s) => s.goal_id === goal.id);
  const raw =
    goal.aggregation === "sum"
      ? goalSignals.reduce((sum, s) => sum + (s.amount ?? 0), 0)
      : goalSignals.length;
  const pct =
    goal.target_value > 0 ? Math.min(100, (raw / goal.target_value) * 100) : 0;
  return { raw, pct, count: goalSignals.length, verdict: verdictFor(pct) };
}
