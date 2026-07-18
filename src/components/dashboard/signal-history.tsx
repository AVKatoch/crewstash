import type { Goal } from "~/lib/scoring";

interface Signal {
  id: string;
  goal_id: string;
  amount: number | null;
  note: string | null;
  created_at: string;
}

export function SignalHistory({
  signals,
  goals,
}: {
  signals: Signal[];
  goals: Goal[];
}) {
  function goalTitle(goalId: string) {
    return goals.find((g) => g.id === goalId)?.title ?? "Unknown goal";
  }

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border p-5">
      <h2 className="font-semibold text-foreground">Recent activity</h2>
      {signals.length === 0 ? (
        <p className="text-sm text-muted-foreground">No signals logged yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {signals.slice(0, 20).map((signal) => (
            <li
              key={signal.id}
              className="flex flex-wrap items-baseline justify-between gap-1 text-sm"
            >
              <span className="text-foreground">
                {goalTitle(signal.goal_id)}
                {signal.note && (
                  <span className="text-muted-foreground">
                    {" "}
                    — {signal.note}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {signal.amount != null &&
                  `$${signal.amount.toLocaleString()} · `}
                {new Date(signal.created_at).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
