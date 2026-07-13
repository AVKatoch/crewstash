import { FeatureGrid } from "~/components/landing/feature-grid";
import { StickyNav } from "~/components/landing/sticky-nav";
import { ValidationWidget } from "~/components/landing/validation-widget";
import { WaitlistForm } from "~/components/landing/waitlist-form";

export default function Home() {
  return (
    <div
      id="top"
      className="min-h-screen bg-landing-ink text-landing-text-1 [background-image:radial-gradient(ellipse_900px_500px_at_12%_-8%,rgba(74,222,128,0.16),transparent_60%),radial-gradient(ellipse_820px_520px_at_92%_4%,rgba(167,139,250,0.14),transparent_60%)]"
    >
      <StickyNav />

      <header className="px-5 pt-[88px] pb-14 sm:px-8">
        <div className="mx-auto grid max-w-[1180px] items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-mint-500/25 bg-mint-500/10 px-3 py-1.5 text-[0.72rem] font-bold tracking-wider text-mint-300 uppercase">
              <span className="size-1.5 rounded-full bg-mint-500 shadow-[0_0_0_3px_rgba(74,222,128,0.25)]" />
              For startup founders
            </span>
            <h1 className="mb-5 max-w-[16ch] text-[clamp(2.5rem,4.1vw,3.55rem)] leading-[1.05] font-extrabold tracking-tight text-balance">
              Validate your idea{" "}
              <span className="bg-gradient-to-r from-mint-300 to-mint-500 bg-clip-text text-transparent">
                before you build it.
              </span>
            </h1>
            <p className="mb-8 max-w-[48ch] text-lg text-landing-text-2">
              crewstash turns customer interviews, waitlist signups, and
              pre-orders into one clear signal — so you know whether to keep
              building or pivot, before you burn six months on it.
            </p>
            <div
              id="waitlist"
              className="mb-8 flex flex-wrap items-start gap-3"
            >
              <WaitlistForm />
              <a
                href="#widget"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-landing-border-strong bg-white/3 px-4.5 text-sm font-semibold text-landing-text-1 transition-transform hover:-translate-y-px hover:bg-white/7"
              >
                <PlayIcon />
                Watch demo
              </a>
            </div>
            <div className="flex flex-wrap gap-5">
              <TrustItem icon={<ShieldIcon />}>
                No credit card required
              </TrustItem>
              <TrustItem icon={<ClockIcon />}>Set up in 5 minutes</TrustItem>
              <TrustItem icon={<UsersIcon />}>
                Built for early-stage founders
              </TrustItem>
            </div>
          </div>

          <div className="rounded-[22px] border border-landing-border-strong bg-white/4 p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[0.72rem] tracking-wide text-landing-text-3 uppercase">
                Your idea pipeline
              </span>
              <span className="text-[0.72rem] tracking-wide text-mint-300 uppercase">
                Live
              </span>
            </div>
            <div className="font-mono text-3xl font-bold tracking-tight">
              54
              <span className="text-base text-landing-text-3">
                /100 avg score
              </span>
            </div>
            <div className="mt-4.5 flex flex-col gap-3">
              <MiniBar
                label="AI Meal Planner"
                pct={84}
                colorClass="bg-gradient-to-r from-mint-700 to-mint-500"
              />
              <MiniBar
                label="Team Expense Tool"
                pct={53}
                colorClass="bg-cyan-400"
              />
              <MiniBar
                label="Local Services Marketplace"
                pct={25}
                colorClass="bg-purple-400"
              />
            </div>
          </div>
        </div>
      </header>

      <section id="widget" className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-10 max-w-[640px]">
            <p className="mb-3 text-xs font-bold tracking-wider text-landing-text-3 uppercase">
              The hook
            </p>
            <h2 className="mb-3 text-[clamp(1.7rem,2.6vw,2.15rem)] font-bold tracking-tight text-balance">
              Watch the score update in real time.
            </h2>
            <p className="text-landing-text-2">
              Log a signal — an interview, a signup, a pre-order — and every
              idea&apos;s validation score and verdict recalculate instantly.
              This is the exact tracker you&apos;d use for your own pipeline.
            </p>
          </div>
          <ValidationWidget />
        </div>
      </section>

      <section id="features" className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-10 max-w-[640px]">
            <p className="mb-3 text-xs font-bold tracking-wider text-landing-text-3 uppercase">
              Why it works
            </p>
            <h2 className="mb-3 text-[clamp(1.7rem,2.6vw,2.15rem)] font-bold tracking-tight text-balance">
              Replace gut feeling with a number you can defend.
            </h2>
            <p className="text-landing-text-2">
              The mechanics that turn &quot;I think people want this&quot; into
              evidence you&apos;d show an investor — or yourself, at 2am, before
              you quit your job.
            </p>
          </div>
          <FeatureGrid />
        </div>
      </section>

      <footer className="border-t border-landing-border px-5 py-11 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-8 flex flex-wrap justify-between gap-10">
            <div>
              <div className="flex items-center gap-2.5 font-bold tracking-tight">
                <span className="flex size-[30px] items-center justify-center rounded-[9px] bg-gradient-to-br from-mint-500 to-mint-700">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-4 stroke-[#04140c]"
                    fill="none"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12.5l4 4 10-10" />
                  </svg>
                </span>
                crewstash
              </div>
              <p className="mt-3 max-w-[32ch] text-sm text-landing-text-3">
                The fastest way to know if your startup idea is worth building.
              </p>
            </div>
            <div className="flex flex-wrap gap-12">
              <div>
                <h4 className="mb-3.5 text-xs tracking-wide text-landing-text-3 uppercase">
                  Product
                </h4>
                <a
                  href="#widget"
                  className="mb-2.5 block text-sm text-landing-text-2 hover:text-landing-text-1"
                >
                  How it works
                </a>
                <a
                  href="#features"
                  className="mb-2.5 block text-sm text-landing-text-2 hover:text-landing-text-1"
                >
                  Pricing
                </a>
                <span className="mb-2.5 block text-sm text-landing-text-3">
                  Security
                </span>
              </div>
              <div>
                <h4 className="mb-3.5 text-xs tracking-wide text-landing-text-3 uppercase">
                  Company
                </h4>
                <span className="mb-2.5 block text-sm text-landing-text-3">
                  About
                </span>
                <span className="mb-2.5 block text-sm text-landing-text-3">
                  Blog
                </span>
                <span className="mb-2.5 block text-sm text-landing-text-3">
                  Careers
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-landing-border pt-6">
            <span className="text-sm text-landing-text-3">
              © 2026 crewstash. All rights reserved.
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

function MiniBar({
  label,
  pct,
  colorClass,
}: {
  label: string;
  pct: number;
  colorClass: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[0.82rem]">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums text-landing-text-2">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/6">
        <div
          className={`h-full rounded-full ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function TrustItem({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span className="flex items-center gap-2 text-[0.82rem] text-landing-text-3">
      {icon}
      {children}
    </span>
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
      className="flex size-[34px] items-center justify-center rounded-[9px] border border-landing-border-strong text-landing-text-2 transition-colors hover:border-white/30 hover:bg-white/4 hover:text-landing-text-1"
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

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M16 3.5a4 4 0 0 1 0 7" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 5l12 7-12 7V5z" />
    </svg>
  );
}
