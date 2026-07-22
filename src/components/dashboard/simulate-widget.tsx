"use client";

import { useMemo, useState, useTransition } from "react";
import { commitSimulatedCapital } from "~/app/dashboard/run-simulation-action";
import { CashChart } from "~/components/dashboard/cash-chart";
import { StatCard } from "~/components/dashboard/stat-card";
import { Button } from "~/components/ui/button";
import {
  buildForecast,
  computeBurn,
  computeConfidence,
  computeRunwayMonths,
  type SpendCategory,
} from "~/lib/runway";

export function SimulateWidget({
  startingCashBalance,
  categories,
  canCommit = true,
}: {
  startingCashBalance: number;
  categories: SpendCategory[];
  canCommit?: boolean;
}) {
  const maxSlider = Math.max(startingCashBalance * 3, 50_000);
  const [amount, setAmount] = useState(startingCashBalance);
  const [isPending, startTransition] = useTransition();

  const burn = useMemo(() => computeBurn(categories), [categories]);
  const runwayMonths = useMemo(
    () => computeRunwayMonths(amount, burn),
    [amount, burn],
  );
  const confidence = useMemo(
    () => computeConfidence(categories, amount),
    [categories, amount],
  );
  const forecast = useMemo(() => buildForecast(amount, burn), [amount, burn]);

  const changed = amount !== startingCashBalance;

  function commit() {
    startTransition(() => {
      commitSimulatedCapital(amount);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
        <div className="flex items-baseline justify-between">
          <label
            htmlFor="investAmount"
            className="font-semibold text-foreground"
          >
            How much are you willing to invest?
          </label>
          <span className="text-2xl font-bold tracking-tight text-foreground">
            ${amount.toLocaleString()}
          </span>
        </div>
        <input
          id="investAmount"
          type="range"
          min={0}
          max={maxSlider}
          step={Math.max(500, Math.round(maxSlider / 200))}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>$0</span>
          <span>${maxSlider.toLocaleString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard
          label="Projected runway"
          value={
            runwayMonths == null ? "∞" : `${runwayMonths.toFixed(1)} months`
          }
        />
        <StatCard label="Monthly burn" value={`$${burn.toLocaleString()}`} />
        <StatCard label="Model confidence" value={`${confidence}%`} />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">
          6-month forecast at ${amount.toLocaleString()}
        </h2>
        <CashChart forecast={forecast} />
      </div>

      {canCommit && (
        <div className="flex items-center gap-3">
          <Button onClick={commit} disabled={!changed || isPending}>
            {isPending
              ? "Saving…"
              : changed
                ? `Set $${amount.toLocaleString()} as my starting capital`
                : "This is already your starting capital"}
          </Button>
        </div>
      )}
    </div>
  );
}
