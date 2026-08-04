import Link from "next/link";
import { startCheckout } from "~/app/dashboard/advanced/upgrade-action";
import { StickyNav } from "~/components/landing/sticky-nav";

const FREE_FEATURES = [
  "Unlimited spend and revenue categories",
  "Live burn, runway, and confidence modeling",
  "Saved, comparable what-if scenarios",
  "Crewstash AI, built into every page",
];

const PRO_FEATURES = [
  "Everything in Free",
  "Multi-scenario forecasting",
  "Investor-ready exports",
  "AI market research with live web search",
];

const ENTERPRISE_FEATURES = [
  "Everything in Pro",
  "Multiple startups or teams",
  "SSO and custom roles",
  "Dedicated support",
];

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="mt-0.5 size-4 shrink-0 text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export default function PricingPage() {
  return (
    <div className="isolate min-h-screen bg-background text-foreground">
      <StickyNav />
      <main className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1080px]">
          <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Pricing
          </p>
          <h1 className="mb-5 text-[clamp(2rem,3.4vw,2.8rem)] font-extrabold tracking-tight text-balance">
            Start free. Upgrade when you&apos;re ready.
          </h1>
          <p className="mb-12 max-w-[56ch] text-lg text-muted-foreground">
            Every founder gets full access to core runway tracking at no cost.
            Upgrade to Pro anytime for deeper forecasting and analysis.
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col rounded-2xl border border-border bg-card p-8">
              <div className="mb-1 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">
                  $0
                </span>
                <span className="text-muted-foreground">/ month</span>
              </div>
              <p className="mb-6 text-sm text-muted-foreground">
                No credit card, no trial countdown.
              </p>
              <ul className="mb-6 flex flex-1 flex-col gap-2.5">
                {FREE_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-foreground"
                  >
                    <Check />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-6 text-sm font-semibold text-foreground transition-transform hover:-translate-y-px hover:bg-accent"
              >
                Get started for free
              </Link>
            </div>

            <div className="relative flex flex-col rounded-2xl border border-primary/40 bg-card p-8">
              <span className="absolute top-8 right-8 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">
                Pro
              </span>
              <div className="mb-1 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">
                  $12
                </span>
                <span className="text-muted-foreground">/ month</span>
              </div>
              <p className="mb-6 text-sm text-muted-foreground">
                For founders who want the full picture.
              </p>
              <ul className="mb-6 flex flex-1 flex-col gap-2.5">
                {PRO_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-foreground"
                  >
                    <Check />
                    {feature}
                  </li>
                ))}
              </ul>
              <form action={startCheckout}>
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_8px_24px_-8px_rgba(245,166,35,0.55)] transition-transform hover:-translate-y-px hover:scale-[1.02]"
                >
                  Upgrade to Pro
                </button>
              </form>
            </div>

            <div className="flex flex-col rounded-2xl border border-border bg-card p-8">
              <div className="mb-1 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">
                  Custom
                </span>
              </div>
              <p className="mb-6 text-sm text-muted-foreground">
                For teams running more than one startup.
              </p>
              <ul className="mb-6 flex flex-1 flex-col gap-2.5">
                {ENTERPRISE_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-foreground"
                  >
                    <Check />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:hello@trycrewstash.com?subject=Crewstash%20Enterprise"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-6 text-sm font-semibold text-foreground transition-transform hover:-translate-y-px hover:bg-accent"
              >
                Contact us
              </a>
            </div>
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            Questions about what happens after beta?{" "}
            <Link
              href="/how-it-works"
              className="text-foreground underline underline-offset-2 hover:text-primary"
            >
              See how Crewstash works
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
