interface Series {
  id: string;
  label: string;
  color: string;
  points: { month: string; value: number }[];
}

export function MultiScenarioChart({ series }: { series: Series[] }) {
  const width = 640;
  const height = 220;
  const paddingLeft = 8;
  const paddingRight = 8;
  const paddingTop = 10;
  const paddingBottom = 24;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const months = series[0]?.points ?? [];
  const maxValue = Math.max(
    1,
    ...series.flatMap((s) => s.points.map((p) => p.value)),
  );

  function toPoints(s: Series) {
    return s.points
      .map((p, i) => {
        const x =
          paddingLeft + (i / Math.max(1, s.points.length - 1)) * chartWidth;
        const y = paddingTop + chartHeight - (p.value / maxValue) * chartHeight;
        return `${x},${y}`;
      })
      .join(" ");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {series.map((s) => (
          <span key={s.id} className="flex items-center gap-1.5">
            <span
              className="inline-block h-0.5 w-3"
              style={{ backgroundColor: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Multi-scenario cash forecast"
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
        {months.map((p, i) => {
          const x =
            paddingLeft + (i / Math.max(1, months.length - 1)) * chartWidth;
          return (
            <text
              key={p.month}
              x={x}
              y={height - 6}
              fontSize={11}
              textAnchor="middle"
              className="fill-muted-foreground"
            >
              {p.month}
            </text>
          );
        })}
        {series.map((s) => (
          <polyline
            key={s.id}
            points={toPoints(s)}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  );
}
