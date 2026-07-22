"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

export function ConfirmSuccessContent() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/onboarding";

  useEffect(() => {
    const channel = new BroadcastChannel("crewstash-auth");
    channel.postMessage({ type: "email-confirmed" });
    channel.close();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
          You&apos;re all set
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Your email is verified. If you still have another Crewstash tab open,
          it should move on by itself — or continue here.
        </p>
        <Link
          href={next}
          className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Continue to setup
        </Link>
      </div>
    </main>
  );
}
