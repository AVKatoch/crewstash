"use client";

import { useActionState } from "react";
import {
  type FeatureRequestState,
  submitFeatureRequest,
} from "~/app/dashboard/feature-request-action";
import { CloseIcon } from "~/components/dashboard/icons";
import { Button } from "~/components/ui/button";

const initialState: FeatureRequestState = { status: "idle" };

export function FeatureRequestModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, isPending] = useActionState(
    submitFeatureRequest,
    initialState,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Request a feature"
        className="flex w-full max-w-md flex-col rounded-lg border border-border bg-card"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
          <span className="font-semibold text-foreground">
            Request a feature
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        {state.status === "success" ? (
          <div className="flex flex-col gap-3 p-5">
            <p className="text-sm text-foreground">
              Sent — thanks! It goes straight to the person building Crewstash.
            </p>
            <Button type="button" onClick={onClose} className="self-start">
              Close
            </Button>
          </div>
        ) : (
          <form action={formAction} className="flex flex-col gap-3 p-5">
            <p className="text-sm text-muted-foreground">
              What would make Crewstash more useful for you? This goes directly
              to the founder.
            </p>
            <textarea
              name="message"
              rows={5}
              required
              placeholder="e.g. I'd love to compare two scenarios side by side..."
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {state.status === "error" && (
              <p className="text-sm text-destructive">{state.message}</p>
            )}
            <Button type="submit" disabled={isPending} className="self-start">
              {isPending ? "Sending…" : "Send request"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
