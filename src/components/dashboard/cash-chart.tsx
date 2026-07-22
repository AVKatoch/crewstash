import type { ForecastPoint } from "~/lib/runway";

const SERIES = [
  { key: "base" as const, label: "Base case", color: "#F5A623", dashed: false },
  {
    key: "conservative" as const,
    label: "Conservative case",
    color: "#f59e0b",
    dashed: true,
  },
  {
    key: "growth" as const,
    label: "Growth case",
    color: "#22c55e",
    dashed: true,
  },
];

export function CashChart({ forecast }: { forecast: ForecastPoint[] }) {
  const width = 640;
  const height = 220;
  const paddingLeft = 8;
  const paddingRight = 8;
  const paddingTop = 10;
  const paddingBottom = 24;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxValue = Math.max(
    1,
    ...forecast.flatMap((f) => [f.base, f.conservative, f.growth]),
  );

  function toPoints(key: "base" | "conservative" | "growth") {
    return forecast
      .map((f, i) => {
        const x =
          paddingLeft + (i / Math.max(1, forecast.length - 1)) * chartWidth;
        const y = paddingTop + chartHeight - (f[key] / maxValue) * chartHeight;
        return `${x},${y}`;
      })
      .join(" ");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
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
        aria-label="Cash balance forecast"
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
        {forecast.map((f, i) => {
          const x =
            paddingLeft + (i / Math.max(1, forecast.length - 1)) * chartWidth;
          return (
            <text
              key={f.month}
              x={x}
              y={height - 6}
              fontSize={11}
              textAnchor="middle"
              className="fill-muted-foreground"
            >
              {f.month}
            </text>
          );
        })}
        <polyline
          points={toPoints("growth")}
          fill="none"
          stroke="#22c55e"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <polyline
          points={toPoints("conservative")}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <polyline
          points={toPoints("base")}
          fill="none"
          stroke="#F5A623"
          strokeWidth={2.5}
        />
      </svg>
    </div>
  );
}
