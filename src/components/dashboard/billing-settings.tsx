"use client";

import { useTransition } from "react";
import { cancelSubscription } from "~/app/dashboard/settings/billing-action";
import { Button } from "~/components/ui/button";
import type { Subscription } from "~/lib/subscription";

export function BillingSettings({
  subscription,
}: {
  subscription: Subscription | null;
}) {
  const [isPending, startTransition] = useTransition();
  const active = subscription?.status === "active";

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
      <div>
        <h2 className="font-semibold text-foreground">Billing</h2>
        <p className="text-sm text-muted-foreground">
          {active
            ? "You're on Crewstash Pro — $12/month."
            : "You're on the free plan. Upgrade from Advanced Features to unlock Pro."}
        </p>
      </div>
      {active && (
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => startTransition(() => cancelSubscription())}
          className="self-start"
        >
          {isPending ? "Canceling…" : "Cancel Pro plan"}
        </Button>
      )}
    </div>
  );
}
