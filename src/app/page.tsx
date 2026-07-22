import Link from "next/link";
import { FeatureGrid } from "~/components/landing/feature-grid";
import { HeroCopy } from "~/components/landing/hero-copy";
import { KineticLine } from "~/components/landing/kinetic-line";
import { LogoTicker } from "~/components/landing/logo-ticker";
import { RunwayDemoWidget } from "~/components/landing/runway-demo-widget";
import { RunwayOrbit } from "~/components/landing/runway-orbit";
import { StickyNav } from "~/components/landing/sticky-nav";
import { Logo } from "~/components/logo";

export default function Home() {
  return (
    <div
      id="top"
      className="isolate min-h-screen overflow-x-hidden bg-background text-foreground"
    >
      <div
        aria-hidden="true"
        className="drift-a pointer-events-none fixed top-[-10%] right-[4%] -z-10 size-[520px] rounded-full blur-[70px] [background:radial-gradient(circle,rgba(245,166,35,0.13),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="drift-b pointer-events-none fixed bottom-[-8%] left-[2%] -z-10 size-[420px] rounded-full blur-[70px] [background:radial-gradient(circle,rgba(94,234,212,0.08),transparent_70%)]"
      />

      <StickyNav />

      <header className="px-5 pt-[64px] pb-14 sm:px-8">
        <div className="mx-auto grid max-w-[1180px] items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <HeroCopy />
          <RunwayOrbit />
        </div>
      </header>

      <section className="px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1180px] justify-center">
          <KineticLine />
        </div>
      </section>

      <section id="widget" className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-10 max-w-[640px]">
            <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
              The hook
            </p>
            <h2 className="mb-3 text-[clamp(1.7rem,2.6vw,2.15rem)] font-bold tracking-tight text-balance">
              Watch runway update in real time.
            </h2>
            <p className="text-muted-foreground">
              Change any number below and watch your runway update instantly.
            </p>
          </div>
          <RunwayDemoWidget />
        </div>
      </section>

      <section id="features" className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-10 max-w-[640px]">
            <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Why it works
            </p>
            <h2 className="mb-3 text-[clamp(1.7rem,2.6vw,2.15rem)] font-bold tracking-tight text-balance">
              Simple by design.
            </h2>
            <p className="text-muted-foreground">
              No spreadsheets, no guessing. Just the numbers that matter.
            </p>
          </div>
          <FeatureGrid />
        </div>
      </section>

      <section className="px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <p className="mb-6 text-center text-xs tracking-wide text-muted-foreground uppercase">
            Trusted by founders backed by
          </p>
          <LogoTicker />
        </div>
      </section>

      <footer className="border-t border-border px-5 py-11 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-8 flex flex-wrap justify-between gap-10">
            <div>
              <div className="flex items-center gap-2.5 font-bold tracking-tight">
                <Logo className="size-[30px]" />
                Crewstash
              </div>
              <p className="mt-3 max-w-[32ch] text-sm text-muted-foreground">
                The fastest way to know how long your runway will last.
              </p>
            </div>
            <div className="flex flex-wrap gap-12">
              <div>
                <h4 className="mb-3.5 text-xs tracking-wide text-muted-foreground uppercase">
                  Product
                </h4>
                <Link
                  href="/how-it-works"
                  className="mb-2.5 block text-sm text-muted-foreground hover:text-foreground"
                >
                  How it works
                </Link>
                <Link
                  href="/pricing"
                  className="mb-2.5 block text-sm text-muted-foreground hover:text-foreground"
                >
                  Pricing
                </Link>
                <span className="mb-2.5 block text-sm text-muted-foreground/60">
                  Security
                </span>
              </div>
              <div>
                <h4 className="mb-3.5 text-xs tracking-wide text-muted-foreground uppercase">
                  Company
                </h4>
                <span className="mb-2.5 block text-sm text-muted-foreground/60">
                  About
                </span>
                <span className="mb-2.5 block text-sm text-muted-foreground/60">
                  Blog
                </span>
                <span className="mb-2.5 block text-sm text-muted-foreground/60">
                  Careers
                </span>
              </div>
              <div>
                <h4 className="mb-3.5 text-xs tracking-wide text-muted-foreground uppercase">
                  Legal
                </h4>
                <Link
                  href="/terms"
                  className="mb-2.5 block text-sm text-muted-foreground hover:text-foreground"
                >
                  Terms of Service
                </Link>
                <Link
                  href="/privacy"
                  className="mb-2.5 block text-sm text-muted-foreground hover:text-foreground"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <span className="text-sm text-muted-foreground">
              © 2026 Crewstash. All rights reserved.
            </span>
            <div className="flex gap-3">
              <SocialLink label="X (Twitter)">
                <path d="M4 4l16 16" />
                <path d="M20 4L4 20" />
              </SocialLink>
              <SocialLink label="GitHub">
                <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2-.2 4-1 4-4.5 0-1-.4-2-1-2.7.1-.3.5-1.4-.1-2.8 0 0-1.1-.3-3.3 1.3a11.5 11.5 0 0 0-6 0C5.9 5.3 4.8 5.6 4.8 5.6c-.6 1.4-.2 2.5-.1 2.8-.6.7-1 1.7-1 2.7 0 3.5 2 4.3 4 4.5-.5.5-.5 1-.5 1.8V21" />
              </SocialLink>
              <SocialLink label="LinkedIn">
                <rect x="3" y="9" width="4" height="11" />
                <circle cx="5" cy="5" r="1.6" />
                <path d="M11 20v-7a3 3 0 0 1 6 0v7M11 20V9" />
              </SocialLink>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SocialLink({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-[34px] items-center justify-center rounded-[9px] border border-border text-muted-foreground transition-colors hover:border-primary/30 hover:bg-accent hover:text-foreground"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  );
}
