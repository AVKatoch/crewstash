"use client";

import { useMemo, useState } from "react";
import { CashChart } from "~/components/dashboard/cash-chart";
import { StatCard } from "~/components/dashboard/stat-card";
import {
  buildForecast,
  computeBurn,
  computeConfidence,
  computeRunwayMonths,
  type SpendCategory,
} from "~/lib/runway";

const INITIAL_CATEGORIES: SpendCategory[] = [
  {
    id: "payroll",
    name: "Payroll",
    monthly_amount: 9000,
    position: 0,
    kind: "spend",
  },
  {
    id: "marketing",
    name: "Marketing",
    monthly_amount: 2500,
    position: 1,
    kind: "spend",
  },
  {
    id: "subs",
    name: "Subscription revenue",
    monthly_amount: 4000,
    position: 2,
    kind: "revenue",
  },
];

const STEP = 500;

export function RunwayDemoWidget() {
  const [cashBalance, setCashBalance] = useState(120000);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);

  function adjust(id: string, delta: number) {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, monthly_amount: Math.max(0, c.monthly_amount + delta) }
          : c,
      ),
    );
  }

  const burn = computeBurn(categories);
  const runwayMonths = computeRunwayMonths(cashBalance, burn);
  const confidence = computeConfidence(categories, cashBalance);
  const forecast = useMemo(
    () => buildForecast(cashBalance, burn),
    [cashBalance, burn],
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-foreground">Your runway, live</p>
        <span className="inline-flex items-center gap-1.5 text-xs text-primary">
          <span className="relative flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative size-1.5 rounded-full bg-primary" />
          </span>
          Try it — adjust the numbers below
        </span>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Current cash"
          value={`$${cashBalance.toLocaleString()}`}
        />
        <StatCard
          label="Projected runway"
          value={runwayMonths == null ? "∞" : `${runwayMonths.toFixed(1)} mo`}
        />
        <StatCard label="Monthly burn" value={`$${burn.toLocaleString()}`} />
        <StatCard label="Model confidence" value={`${confidence}%`} />
      </div>

      <div className="mb-5">
        <CashChart forecast={forecast} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
          <span className="text-sm font-medium text-foreground">
            Current cash balance
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm tabular-nums text-foreground">
              ${cashBalance.toLocaleString()}
            </span>
            <Stepper
              label="Decrease cash balance"
              onClick={() => setCashBalance((v) => Math.max(0, v - STEP * 10))}
            >
              <MinusIcon />
            </Stepper>
            <Stepper
              label="Increase cash balance"
              onClick={() => setCashBalance((v) => v + STEP * 10)}
            >
              <PlusIcon />
            </Stepper>
          </div>
        </div>
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
          >
            <span className="text-sm font-medium text-foreground">
              {c.name}
              {c.kind === "revenue" && (
                <span className="ml-2 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-xs text-emerald-500">
                  revenue
                </span>
              )}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm tabular-nums text-foreground">
                ${c.monthly_amount.toLocaleString()}/mo
              </span>
              <Stepper
                label={`Decrease ${c.name}`}
                onClick={() => adjust(c.id, -STEP)}
              >
                <MinusIcon />
              </Stepper>
              <Stepper
                label={`Increase ${c.name}`}
                onClick={() => adjust(c.id, STEP)}
              >
                <PlusIcon />
              </Stepper>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stepper({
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
      className="flex size-7 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-accent active:scale-90"
    >
      {children}
    </button>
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
