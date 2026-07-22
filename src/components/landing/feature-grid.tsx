"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";

interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const FEATURES: Feature[] = [
  {
    title: "Set your capital, see your runway",
    description:
      "Enter how much you're investing in your startup and Crewstash instantly shows how many months it lasts — no spreadsheet required.",
    icon: <BankIcon />,
  },
  {
    title: "Categories drive the math",
    description:
      "Break spend and revenue into categories once, and every projection — burn, runway, confidence — recalculates automatically as they change.",
    icon: <LayersIcon />,
  },
  {
    title: "Save scenarios, compare instantly",
    description:
      "Name a hiring freeze or a marketing cut, layer it on top of your real numbers, and see exactly how many extra months of runway it buys you.",
    icon: <ChartIcon />,
  },
];

export function FeatureGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {FEATURES.map((feature) => (
        <FeatureCard key={feature.title} feature={feature} />
      ))}
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !el) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl border border-border bg-card p-6 transition-all duration-500 hover:border-primary/30",
        visible ? "translate-y-0 opacity-100" : "translate-y-3.5 opacity-0",
      )}
    >
      <div className="mb-4.5 flex size-[42px] items-center justify-center rounded-[11px] border border-primary/25 bg-primary/10 text-primary">
        {feature.icon}
      </div>
      <h3 className="mb-2.5 font-bold text-foreground">{feature.title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {feature.description}
      </p>
    </div>
  );
}

function BankIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 10 12 4l9 6" />
      <path d="M5 10v9M9 10v9M15 10v9M19 10v9" />
      <path d="M3 19h18" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3 8 4-8 4-8-4z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}
