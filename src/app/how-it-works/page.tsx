import Link from "next/link";
import { JourneyTimeline } from "~/components/landing/journey-timeline";
import { StickyNav } from "~/components/landing/sticky-nav";

export default function HowItWorksPage() {
  return (
    <div className="isolate min-h-screen bg-background text-foreground">
      <StickyNav />
      <main className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[760px]">
          <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            How it works
          </p>
          <h1 className="mb-5 text-[clamp(2rem,3.4vw,2.8rem)] font-extrabold tracking-tight text-balance">
            From first visit to your first runway number.
          </h1>
          <p className="mb-12 max-w-[56ch] text-lg text-muted-foreground">
            No guessing. Just your capital and your spend, turned into one clear
            number — and kept that way.
          </p>

          <JourneyTimeline />

          <div className="mt-14 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_8px_24px_-8px_rgba(245,166,35,0.55)] transition-transform hover:-translate-y-px hover:scale-[1.02]"
            >
              Get started
            </Link>
            <Link
              href="/#widget"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              See the live demo →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
