"use client";

import { useActionState } from "react";
import { joinWaitlist, type WaitlistState } from "~/app/waitlist-action";

const initialState: WaitlistState = { status: "idle" };

export function WaitlistForm() {
  const [state, formAction, isPending] = useActionState(
    joinWaitlist,
    initialState,
  );

  if (state.status === "success") {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-mint-500/30 bg-mint-500/10 px-4 py-2.5 text-sm font-medium text-mint-300">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
        You&apos;re on the list — check your email to confirm.
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <input
          type="email"
          name="email"
          required
          placeholder="you@startup.com"
          className="h-10 min-w-[220px] flex-1 rounded-lg border border-landing-border-strong bg-white/3 px-3.5 text-sm text-landing-text-1 outline-none placeholder:text-landing-text-3 focus-visible:border-mint-500 focus-visible:ring-[3px] focus-visible:ring-mint-500/30"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-mint-500 px-5 text-sm font-semibold whitespace-nowrap text-[#04140c] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_8px_24px_-8px_rgba(74,222,128,0.55)] transition-transform hover:-translate-y-px hover:scale-[1.02] disabled:pointer-events-none disabled:opacity-60"
        >
          {isPending ? "Joining…" : "Join the waitlist"}
        </button>
      </div>
      {state.status === "error" && (
        <p className="text-sm text-landing-danger">{state.message}</p>
      )}
    </form>
  );
}
