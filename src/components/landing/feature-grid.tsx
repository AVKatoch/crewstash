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
    title: "Signal, not opinions",
    description:
      "Log real interviews, waitlist signups, and pre-orders instead of relying on gut feeling or flattery from friends and family.",
    icon: <PulseIcon />,
  },
  {
    title: "One score, no guesswork",
    description:
      "A single weighted validation score across demand, willingness to pay, and problem urgency — so you know exactly where an idea stands, at a glance.",
    icon: <TargetIcon />,
  },
  {
    title: "Built for iteration",
    description:
      "Track multiple ideas side by side and see which one earns real traction before you commit months of build time to the wrong one.",
    icon: <RefreshIcon />,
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
        "rounded-2xl border border-landing-border bg-landing-panel p-6 transition-all duration-500 hover:border-landing-border-strong hover:bg-[#111726]",
        visible ? "translate-y-0 opacity-100" : "translate-y-3.5 opacity-0",
      )}
    >
      <div className="mb-4.5 flex size-[42px] items-center justify-center rounded-[11px] border border-mint-500/22 bg-mint-500/10 text-mint-300">
        {feature.icon}
      </div>
      <h3 className="mb-2.5 font-bold text-landing-text-1">{feature.title}</h3>
      <p className="text-sm leading-relaxed text-landing-text-2">
        {feature.description}
      </p>
    </div>
  );
}

function PulseIcon() {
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
      <path d="M3 12h4l3-8 4 16 3-8h4" />
    </svg>
  );
}

function TargetIcon() {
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
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RefreshIcon() {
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
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}
