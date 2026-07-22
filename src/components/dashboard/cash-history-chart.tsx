interface Snapshot {
  id: string;
  cash_balance: number;
  created_at: string;
}

export function CashHistoryChart({ snapshots }: { snapshots: Snapshot[] }) {
  if (snapshots.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        Update your starting capital a couple more times in Settings to start
        seeing an actual-cash trend here.
      </p>
    );
  }

  const width = 640;
  const height = 180;
  const paddingLeft = 8;
  const paddingRight = 8;
  const paddingTop = 10;
  const paddingBottom = 24;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxValue = Math.max(1, ...snapshots.map((s) => s.cash_balance));
  const points = snapshots
    .map((s, i) => {
      const x =
        paddingLeft + (i / Math.max(1, snapshots.length - 1)) * chartWidth;
      const y =
        paddingTop + chartHeight - (s.cash_balance / maxValue) * chartHeight;
      return `${x},${y}`;
    })
    .join(" ");

  const first = snapshots[0];
  const last = snapshots[snapshots.length - 1];
  const change = last && first ? last.cash_balance - first.cash_balance : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">
          {new Date(snapshots[0]?.created_at ?? "").toLocaleDateString()} —{" "}
          {new Date(
            snapshots[snapshots.length - 1]?.created_at ?? "",
          ).toLocaleDateString()}
        </span>
        <span
          className={
            change >= 0 ? "text-emerald-500" : "text-red-500 font-medium"
          }
        >
          {change >= 0 ? "+" : ""}${change.toLocaleString()} total
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Actual cash balance over time"
      >
        {[0, 0.5, 1].map((t) => (
          <line
            key={t}
            x1={paddingLeft}
            x2={width - paddingRight}
            y1={paddingTop + chartHeight * t}
            y2={paddingTop + chartHeight * t}
            stroke="currentColor"
            className="text-border"
            strokeWidth={1}
          />
        ))}
        <polyline
          points={points}
          fill="none"
          stroke="#F5A623"
          strokeWidth={2.5}
        />
      </svg>
    </div>
  );
}
