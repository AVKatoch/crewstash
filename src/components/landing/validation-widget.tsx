"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";

interface Idea {
  id: string;
  name: string;
  category: string;
  goal: number;
  collected: number;
}

const INITIAL_IDEAS: Idea[] = [
  {
    id: "meal",
    name: "AI Meal Planner",
    category: "Consumer app",
    goal: 25,
    collected: 21,
  },
  {
    id: "exp",
    name: "Team Expense Tool",
    category: "B2B SaaS",
    goal: 30,
    collected: 16,
  },
  {
    id: "local",
    name: "Local Services Marketplace",
    category: "Marketplace",
    goal: 20,
    collected: 5,
  },
];

const DEFAULT_ACCENT = { ring: "ring-mint-500", avatarBg: "bg-mint-500/15" };

const ACCENTS: Record<string, { ring: string; avatarBg: string }> = {
  meal: DEFAULT_ACCENT,
  exp: { ring: "ring-cyan-400", avatarBg: "bg-cyan-400/15" },
  local: { ring: "ring-purple-400", avatarBg: "bg-purple-400/15" },
};

function score(idea: Idea) {
  return (idea.collected / idea.goal) * 100;
}

function verdict(pct: number) {
  if (pct >= 70)
    return { label: "Build it", text: "text-mint-500", bar: "bg-mint-500" };
  if (pct >= 40)
    return { label: "Keep testing", text: "text-gold-400", bar: "bg-gold-400" };
  return {
    label: "Weak signal",
    text: "text-landing-danger",
    bar: "bg-landing-danger",
  };
}

export function ValidationWidget() {
  const [ideas, setIdeas] = useState(INITIAL_IDEAS);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const prevRects = useRef(new Map<string, DOMRect>());

  const ranked = [...ideas].sort((a, b) => score(b) - score(a));
  const avg = Math.round(
    ideas.reduce((s, i) => s + score(i), 0) / ideas.length,
  );
  const totalSignals = ideas.reduce((s, i) => s + i.collected, 0);

  function adjust(id: string, delta: number) {
    const rects = new Map<string, DOMRect>();
    rowRefs.current.forEach((el, rowId) => {
      rects.set(rowId, el.getBoundingClientRect());
    });
    prevRects.current = rects;

    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id
          ? {
              ...idea,
              collected: Math.max(
                0,
                Math.min(Math.round(idea.goal * 1.4), idea.collected + delta),
              ),
            }
          : idea,
      ),
    );
  }

  useLayoutEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;
    rowRefs.current.forEach((el, id) => {
      const prev = prevRects.current.get(id);
      if (!prev) return;
      const next = el.getBoundingClientRect();
      const dy = prev.top - next.top;
      if (Math.abs(dy) > 1) {
        el.style.transition = "none";
        el.style.transform = `translateY(${dy}px)`;
        requestAnimationFrame(() => {
          el.style.transition = "transform 400ms cubic-bezier(.2,.8,.2,1)";
          el.style.transform = "translateY(0)";
        });
      }
    });
  }, []);

  return (
    <div className="rounded-[22px] border border-landing-border-strong bg-gradient-to-b from-[#141c2aa6] to-[#0a0e16bf] p-5 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.06)_inset] backdrop-blur-xl backdrop-saturate-150 sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="mb-1.5 font-bold text-landing-text-1">
            Your idea pipeline
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs text-mint-300">
            <span className="relative size-1.5 rounded-full bg-mint-500">
              <span className="absolute inset-[-5px] animate-landing-pulse rounded-full bg-mint-500 opacity-50" />
            </span>
            Live scoring
          </span>
        </div>
        <div className="flex gap-7">
          <Meta label="Avg. score" value={avg} />
          <Meta label="Ideas tracked" value={ideas.length} />
          <Meta label="Signals logged" value={totalSignals} />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {ranked.map((idea, i) => {
          const pct = Math.min(100, score(idea));
          const v = verdict(score(idea));
          const accent = ACCENTS[idea.id] ?? DEFAULT_ACCENT;
          return (
            <div
              key={idea.id}
              ref={(el) => {
                if (el) rowRefs.current.set(idea.id, el);
                else rowRefs.current.delete(idea.id);
              }}
              className={cn(
                "flex flex-wrap items-center gap-4 rounded-2xl border p-4",
                i === 0
                  ? "border-mint-500/35 bg-mint-500/5"
                  : "border-landing-border bg-white/2",
              )}
            >
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-[9px] border font-mono text-sm font-bold",
                    i === 0
                      ? "border-transparent bg-gradient-to-br from-[#ffe08a] to-gold-400 text-[#3a2504]"
                      : "border-landing-border bg-white/5 text-landing-text-2",
                  )}
                >
                  {i === 0 ? <TrophyIcon /> : `#${i + 1}`}
                </div>
                <div
                  className={cn(
                    "flex size-[38px] shrink-0 items-center justify-center rounded-[11px] text-sm font-bold text-landing-text-1 ring-[1.5px]",
                    accent.ring,
                    accent.avatarBg,
                  )}
                >
                  {idea.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="text-[0.96rem] font-semibold text-landing-text-1">
                    {idea.name}
                  </div>
                  <div className="mt-0.5 text-xs text-landing-text-3">
                    {idea.category} ·{" "}
                    <span className="tabular-nums text-landing-text-2">
                      {idea.collected}
                    </span>{" "}
                    /{" "}
                    <span className="tabular-nums text-landing-text-2">
                      {idea.goal}
                    </span>{" "}
                    signals
                  </div>
                </div>
              </div>

              <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
                <div className="flex items-baseline justify-between">
                  <span
                    className={cn(
                      "font-mono text-base font-bold tabular-nums",
                      v.text,
                    )}
                  >
                    {Math.round(score(idea))}%
                  </span>
                  <span className="text-[0.7rem] text-landing-text-3">
                    of goal
                  </span>
                </div>
                <div className="h-[9px] overflow-hidden rounded-full bg-white/6">
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-450",
                      v.bar,
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="text-right">
                <div className={cn("text-[0.92rem] font-bold", v.text)}>
                  {v.label}
                </div>
                <div className="mt-0.5 text-xs text-landing-text-3">
                  {Math.round(score(idea))}% validated
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <StepperButton
                  label={`Remove one signal from ${idea.name}`}
                  onClick={() => adjust(idea.id, -1)}
                >
                  <MinusIcon />
                </StepperButton>
                <StepperButton
                  label={`Log one more signal for ${idea.name}`}
                  onClick={() => adjust(idea.id, 1)}
                >
                  <PlusIcon />
                </StepperButton>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-center gap-2 text-xs text-landing-text-3">
        <ClockIcon />
        Score = signals collected ÷ signals needed. 70%+ and we call it
        validated, 40–69% keep testing, below that we&apos;d suggest a pivot
        conversation.
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-right">
      <div className="font-mono text-xl font-bold tabular-nums text-landing-text-1">
        {value}
      </div>
      <div className="mt-0.5 text-[0.68rem] tracking-wide text-landing-text-3 uppercase">
        {label}
      </div>
    </div>
  );
}

function StepperButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-7 items-center justify-center rounded-lg border border-landing-border-strong bg-white/3 text-landing-text-1 transition-colors hover:bg-white/9 active:scale-90"
    >
      {children}
    </button>
  );
}

function TrophyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 7l4 3 5-6 5 6 4-3-2 11H5L3 7z" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}
