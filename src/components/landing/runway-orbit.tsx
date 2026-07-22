"use client";

import { useEffect, useState } from "react";

interface Avatar {
  emoji: string;
  angle: number;
  radius: number;
  orbit: 1 | 2 | 3 | 4;
  size?: "md" | "lg";
  square?: boolean;
  glow: "amber" | "mint" | "rose" | "blue";
}

const AVATARS: Avatar[] = [
  { emoji: "$", angle: 250, radius: 96, orbit: 1, square: true, glow: "amber" },
  { emoji: "%", angle: 40, radius: 138, orbit: 2, glow: "mint" },
  { emoji: "⏳", angle: 160, radius: 138, orbit: 2, size: "lg", glow: "rose" },
  {
    emoji: "📊",
    angle: 290,
    radius: 138,
    orbit: 2,
    square: true,
    glow: "blue",
  },
  { emoji: "💰", angle: 120, radius: 178, orbit: 3, size: "lg", glow: "rose" },
  { emoji: "⛽", angle: 20, radius: 198, orbit: 4, glow: "amber" },
  {
    emoji: "📈",
    angle: 80,
    radius: 198,
    orbit: 4,
    size: "lg",
    square: true,
    glow: "blue",
  },
  {
    emoji: "🏦",
    angle: 205,
    radius: 198,
    orbit: 4,
    size: "lg",
    square: true,
    glow: "rose",
  },
  { emoji: "⚖️", angle: 320, radius: 198, orbit: 4, glow: "amber" },
];

const GLOW: Record<Avatar["glow"], string> = {
  amber: "shadow-[0_0_18px_3px_rgba(245,166,35,0.4)]",
  mint: "shadow-[0_0_18px_3px_rgba(94,234,212,0.35)]",
  rose: "shadow-[0_0_18px_3px_rgba(244,114,182,0.32)]",
  blue: "shadow-[0_0_18px_3px_rgba(96,165,250,0.32)]",
};

export function RunwayOrbit() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const dur = 1600;
      let startT: number | null = null;
      function tick(ts: number) {
        if (startT === null) startT = ts;
        const p = Math.min(1, (ts - startT) / dur);
        const eased = 1 - (1 - p) ** 3;
        setCount(Math.round(eased * 2400));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }, 900);
    return () => clearTimeout(timeout);
  }, []);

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
        <div className="font-heading text-4xl font-bold text-foreground tabular-nums">
          {count.toLocaleString()}+
        </div>
        <div className="mt-0.5 text-xs font-semibold text-muted-foreground">
          founders tracked
        </div>
      </div>

      {AVATARS.map((a, i) => (
        <div
          key={`${a.orbit}-${a.angle}`}
          className={`orbit-avatar flex items-center justify-center border border-border bg-card ${
            a.size === "lg" ? "size-[15%] text-2xl" : "size-[12%] text-lg"
          } ${a.square ? "rounded-2xl" : "rounded-full"} ${GLOW[a.glow]}`}
          style={
            {
              "--ang": `${a.angle}deg`,
              "--rad": `${a.radius}px`,
              animationDelay: `${0.5 + i * 0.2}s`,
            } as React.CSSProperties
          }
        >
          {a.emoji}
        </div>
      ))}
    </div>
  );
}
