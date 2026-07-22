import Link from "next/link";
import { StickyNav } from "~/components/landing/sticky-nav";

const STEPS = [
  {
    title: "1. Add your startup",
    description:
      "Give Crewstash your startup name and a one-sentence description. That's all it takes to get started.",
  },
  {
    title: "2. Set your budget",
    description:
      "Enter how much capital you're investing, then add planned spend or revenue categories. Burn and runway calculate automatically from these.",
  },
  {
    title: "3. Track and adjust anytime",
    description:
      "Save named what-if scenarios — a hiring freeze, a marketing cut — and compare them against your real numbers. Crewstash AI is built into every page to answer questions about your model.",
  },
];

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
            Three steps to know your runway.
          </h1>
          <p className="mb-12 max-w-[56ch] text-lg text-muted-foreground">
            No guessing. Just your capital and your spend, turned into one clear
            number.
          </p>

          <div className="flex flex-col gap-8">
            {STEPS.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <h2 className="mb-2 font-bold text-foreground">{step.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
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
