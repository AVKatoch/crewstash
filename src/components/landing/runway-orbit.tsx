import type * as React from "react";

type IconProps = { className?: string };

function DollarIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2v20M16.5 6.5C16.5 5 14.5 4 12 4s-4.5 1-4.5 3 2 3 4.5 3.5 4.5 1.5 4.5 3.5-2 3-4.5 3-4.5-1-4.5-2.5" />
    </svg>
  );
}

function PercentIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 19 19 5M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
    </svg>
  );
}

function HourglassIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2h12M6 22h12M7 2c0 5 5 6 5 10s-5 5-5 10M17 2c0 5-5 6-5 10s5 5 5 10" />
    </svg>
  );
}

function BarChartIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}

function MoneyBagIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 3h6l1.5 3.2M9 3 7.5 6.2M6 6h12c1.5 4 1.5 9-1 13a3 3 0 0 1-2.5 1.3h-5A3 3 0 0 1 7 19c-2.5-4-2.5-9-1-13z" />
      <path d="M12 10v6M10 12h4" />
    </svg>
  );
}

function FuelIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 21V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M3 21h12M14 8h2.5l3 3v6a1.5 1.5 0 0 1-3 0v-2h-2.5" />
      <path d="M6 7h6" />
    </svg>
  );
}

function TrendUpIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 17 10 10l4 4 7-7M15 6h6v6" />
    </svg>
  );
}

function BankIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21h18M4 21V10M20 21V10M12 3l9 5H3zM8 10v11M16 10v11" />
    </svg>
  );
}

function ScaleIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v18M8 21h8M12 5l-5 8a3 3 0 0 0 6 0zM12 5l5 8a3 3 0 0 1-6 0z" />
    </svg>
  );
}

interface OrbitItem {
  Icon: (props: IconProps) => React.ReactElement;
  angle: number;
  radius: number;
  orbit: 1 | 2 | 3 | 4;
  size?: "md" | "lg";
  square?: boolean;
  glow: "amber" | "mint" | "rose" | "blue";
}

const ORBIT_ITEMS: OrbitItem[] = [
  {
    Icon: DollarIcon,
    angle: 250,
    radius: 96,
    orbit: 1,
    square: true,
    glow: "amber",
  },
  { Icon: PercentIcon, angle: 40, radius: 138, orbit: 2, glow: "mint" },
  {
    Icon: HourglassIcon,
    angle: 160,
    radius: 138,
    orbit: 2,
    size: "lg",
    glow: "rose",
  },
  {
    Icon: BarChartIcon,
    angle: 290,
    radius: 138,
    orbit: 2,
    square: true,
    glow: "blue",
  },
  {
    Icon: MoneyBagIcon,
    angle: 120,
    radius: 178,
    orbit: 3,
    size: "lg",
    glow: "rose",
  },
  { Icon: FuelIcon, angle: 20, radius: 198, orbit: 4, glow: "amber" },
  {
    Icon: TrendUpIcon,
    angle: 80,
    radius: 198,
    orbit: 4,
    size: "lg",
    square: true,
    glow: "blue",
  },
  {
    Icon: BankIcon,
    angle: 205,
    radius: 198,
    orbit: 4,
    size: "lg",
    square: true,
    glow: "rose",
  },
  { Icon: ScaleIcon, angle: 320, radius: 198, orbit: 4, glow: "amber" },
];

const GLOW: Record<OrbitItem["glow"], string> = {
  amber: "shadow-[0_0_18px_3px_rgba(245,166,35,0.4)]",
  mint: "shadow-[0_0_18px_3px_rgba(94,234,212,0.35)]",
  rose: "shadow-[0_0_18px_3px_rgba(244,114,182,0.32)]",
  blue: "shadow-[0_0_18px_3px_rgba(96,165,250,0.32)]",
};

export function RunwayOrbit() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[420px]"
      aria-hidden="true"
    >
      <div
        className="orbit-ring"
        style={{
          width: "170px",
          height: "170px",
          animation: "spin-ccw 26s linear infinite",
        }}
      />
      <div
        className="orbit-ring"
        style={{
          width: "244px",
          height: "244px",
          animation: "spin-cw 36s linear infinite",
        }}
      />
      <div
        className="orbit-ring"
        style={{
          width: "318px",
          height: "318px",
          animation: "spin-cw 46s linear infinite",
        }}
      />
      <div
        className="orbit-ring"
        style={{
          width: "100%",
          height: "100%",
          animation: "spin-cw 56s linear infinite",
        }}
      />

      <div className="absolute top-1/2 left-1/2 z-[3] -translate-x-1/2 -translate-y-1/2 text-center">
        <div className="font-heading text-3xl font-bold text-foreground">
          Live
        </div>
        <div className="mt-0.5 text-xs font-semibold text-muted-foreground">
          runway tracking
        </div>
      </div>

      {ORBIT_ITEMS.map((item, i) => (
        <div
          key={`${item.orbit}-${item.angle}`}
          className={`orbit-avatar flex items-center justify-center border border-border bg-card text-foreground ${
            item.size === "lg" ? "size-[15%]" : "size-[12%]"
          } ${item.square ? "rounded-2xl" : "rounded-full"} ${GLOW[item.glow]}`}
          style={
            {
              "--ang": `${item.angle}deg`,
              "--rad": `${item.radius}px`,
              animationDelay: `${0.5 + i * 0.2}s`,
            } as React.CSSProperties
          }
        >
          <item.Icon
            className={item.size === "lg" ? "size-[45%]" : "size-[40%]"}
          />
        </div>
      ))}
    </div>
  );
}
