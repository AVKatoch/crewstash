"use client";

import { useActionState } from "react";
import { logSignal, type SignalState } from "~/app/dashboard/signal-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import type { Goal } from "~/lib/scoring";

const initialState: SignalState = { status: "idle" };

export function SignalForm({ goals }: { goals: Goal[] }) {
  const [state, formAction, isPending] = useActionState(
    logSignal,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-lg border border-border p-5"
    >
      <h2 className="font-semibold text-foreground">Log a signal</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="goalId">Goal</Label>
          <select
            id="goalId"
            name="goalId"
            required
            defaultValue=""
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>
              Select a goal
            </option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="amount">Amount (optional)</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            min={0}
            step="0.01"
            placeholder="e.g. 250"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note">Note (optional)</Label>
          <Input
            id="note"
            name="note"
            maxLength={500}
            placeholder="What happened?"
          />
        </div>
      </div>
      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}
      {state.status === "success" && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          Signal logged.
        </p>
      )}
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Logging…" : "Log signal"}
      </Button>
    </form>
  );
}
