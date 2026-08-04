"use client";

import { useActionState, useState } from "react";
import {
  type ResetStartupState,
  resetStartup,
} from "~/app/dashboard/settings/reset-startup-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

const initialState: ResetStartupState = { status: "idle" };

export function DangerZone({ startupName }: { startupName: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, isPending] = useActionState(
    resetStartup,
    initialState,
  );

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-destructive/30 bg-card p-5">
      <div>
        <h2 className="font-semibold text-foreground">Danger zone</h2>
        <p className="text-sm text-muted-foreground">
          Permanently delete this startup — its goals, categories, scenarios,
          checklist, and history. This can't be undone.
        </p>
      </div>
      {!confirming ? (
        <Button
          type="button"
          variant="destructive"
          className="self-start"
          onClick={() => setConfirming(true)}
        >
          Reset my startup
        </Button>
      ) : (
        <form action={formAction} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="confirmName">
              Type <span className="font-semibold">{startupName}</span> to
              confirm
            </Label>
            <Input id="confirmName" name="confirmName" autoComplete="off" />
          </div>
          {state.status === "error" && (
            <p className="text-sm text-destructive">{state.message}</p>
          )}
          <div className="flex gap-2">
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending ? "Resetting…" : "Permanently reset"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
