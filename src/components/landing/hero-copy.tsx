"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TypewriterHeading } from "~/components/landing/typewriter-heading";
import { cn } from "~/lib/utils";

const HEADLINE =
  "See exactly how long your startup's cash will last, before it runs out.";
const SPLIT_AT = 42;

const STATS = [
  {
    end: 0,
    prefix: "$",
    suffix: "",
    decimals: 0,
    label: "to start, no card required",
  },
  {
    end: 3,
    prefix: "",
    suffix: "",
    decimals: 0,
    label: "scenario modes, compared instantly",
  },
  {
    end: 12,
    prefix: "$",
    suffix: "/mo",
    decimals: 0,
    label: "for the full Pro picture",
  },
];

export function HeroCopy() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div>
      <p
        className={cn(
          "mb-5 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary uppercase opacity-0",
          revealed && "animate-fade-up",
        )}
        style={{ animationDelay: "0s" }}
      >
        Cash runway, tracked live
      </p>
      <TypewriterHeading
        text={HEADLINE}
        splitAt={SPLIT_AT}
        onDone={() => setRevealed(true)}
        className="mb-5 min-h-[9.5rem] max-w-[18ch] text-[clamp(2.1rem,3.6vw,3rem)] leading-[1.08] font-bold tracking-tight text-balance sm:min-h-[7rem]"
      />
      <p
        className={cn(
          "mb-8 max-w-[46ch] text-lg text-muted-foreground opacity-0",
          revealed && "animate-fade-up",
        )}
        style={{ animationDelay: "0.1s" }}
      >
        Enter what you&apos;re investing and spending. Crewstash turns it into a
        live runway number, and tells you the moment it gets short.
      </p>
      <div
        className={cn(
          "mb-9 flex flex-wrap items-center gap-3 opacity-0",
          revealed && "animate-fade-up",
        )}
        style={{ animationDelay: "0.2s" }}
      >
        <span className="border-glow inline-block">
          <Link
            href="/signup"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-px hover:scale-[1.02]"
          >
            Get started
          </Link>
        </span>
        <a
          href="#widget"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-4.5 text-sm font-semibold text-foreground transition-transform hover:-translate-y-px hover:bg-accent"
        >
          Watch live demo
        </a>
      </div>
      <div
        className={cn(
          "flex flex-wrap items-center gap-7 opacity-0",
          revealed && "animate-fade-up",
        )}
        style={{ animationDelay: "0.35s" }}
      >
        {STATS.map((stat, i) => (
          <StatCountUp
            key={stat.label}
            start={revealed}
            delayMs={i * 120}
            {...stat}
          />
        ))}
      </div>
    </div>
  );
}

function StatCountUp({
  start,
  end,
  prefix,
  suffix,
  decimals,
  label,
  delayMs,
}: {
  start: boolean;
  end: number;
  prefix: string;
  suffix: string;
  decimals: number;
  label: string;
  delayMs: number;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    const timeout = setTimeout(() => {
      const dur = 1200;
      let startT: number | null = null;
      function tick(ts: number) {
        if (startT === null) startT = ts;
        const p = Math.min(1, (ts - startT) / dur);
        const eased = 1 - (1 - p) ** 3;
        setValue(eased * end);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }, delayMs);
    return () => clearTimeout(timeout);
  }, [start, end, delayMs]);

  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-heading text-2xl font-bold text-foreground tabular-nums">
        {prefix}
        {decimals ? value.toFixed(decimals) : Math.round(value)}
        {suffix}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
