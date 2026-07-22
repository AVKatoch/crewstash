import Link from "next/link";
import { StickyNav } from "~/components/landing/sticky-nav";

export default function PrivacyPage() {
  return (
    <div className="isolate min-h-screen bg-background text-foreground">
      <StickyNav />
      <main className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[720px]">
          <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Legal
          </p>
          <h1 className="mb-3 text-[clamp(1.9rem,3vw,2.4rem)] font-extrabold tracking-tight text-balance">
            Privacy Policy
          </h1>
          <p className="mb-10 text-sm text-muted-foreground">
            Last updated July 22, 2026
          </p>

          <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground [&_h2]:mt-2 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
            <section>
              <h2>1. What this covers</h2>
              <p>
                This Privacy Policy explains what information Crewstash collects
                when you use trycrewstash.com, how we use it, and who we share
                it with. By using Crewstash, you agree to the practices
                described here.
              </p>
            </section>

            <section>
              <h2>2. Information we collect</h2>
              <p>Directly from you:</p>
              <ul>
                <li>
                  Account info: email address and password (or your Google
                  account, if you sign in with Google).
                </li>
                <li>
                  Startup data: your startup&apos;s name, description, industry,
                  starting capital, planned spend and revenue categories, and
                  any answers you give during the idea-viability assessment.
                </li>
                <li>
                  Collaborator invites: the email address of anyone you invite
                  to your startup.
                </li>
                <li>Feature requests and support messages you send us.</li>
                <li>
                  Billing info: if you subscribe to Pro, Stripe collects your
                  payment details directly — we never see or store your full
                  card number.
                </li>
              </ul>
              <p>Automatically:</p>
              <ul>
                <li>
                  Basic usage data (pages visited, actions taken) to keep the
                  product working and improve it.
                </li>
              </ul>
            </section>

            <section>
              <h2>3. How we use your information</h2>
              <ul>
                <li>
                  To provide the core product: computing your burn rate, runway,
                  and scenario projections from the numbers you enter.
                </li>
                <li>
                  To generate your idea-viability assessment and AI chat
                  responses, which are sent to our AI provider along with your
                  startup&apos;s context so it can respond specifically to your
                  numbers.
                </li>
                <li>
                  To send transactional email — confirming your account,
                  low-runway alerts you&apos;ve opted into, and collaborator
                  invites.
                </li>
                <li>
                  To process subscription payments and manage your billing
                  status.
                </li>
                <li>
                  To respond to feature requests and support messages you send
                  us.
                </li>
              </ul>
              <p>
                We don&apos;t sell your data, and we don&apos;t use your
                startup&apos;s financial data to train AI models.
              </p>
            </section>

            <section>
              <h2>4. Who we share it with</h2>
              <p>
                We share data only with the service providers that power
                Crewstash:
              </p>
              <ul>
                <li>
                  <strong>Supabase</strong> — hosts our database and handles
                  authentication.
                </li>
                <li>
                  <strong>Stripe</strong> — processes subscription payments.
                </li>
                <li>
                  <strong>Resend</strong> — sends transactional emails on our
                  behalf.
                </li>
                <li>
                  <strong>Vercel AI Gateway / Anthropic</strong> — powers the
                  Crewstash AI assistant and idea-viability assessment, using
                  the startup context needed to answer your questions.
                </li>
                <li>
                  <strong>Cloudflare</strong> — hosts the application.
                </li>
              </ul>
              <p>
                Each provider only receives what it needs to do its job. We
                don&apos;t sell or rent your personal or financial data to third
                parties.
              </p>
            </section>

            <section>
              <h2>5. Collaborators and shared data</h2>
              <p>
                If you invite a collaborator to your startup, they can see (and,
                if given editor access, edit) the startup data you&apos;ve
                shared — the same data described in Section 2. Removing a
                collaborator immediately revokes their access.
              </p>
            </section>

            <section>
              <h2>6. Data retention and deletion</h2>
              <p>
                We keep your data for as long as your account is active. You can
                request deletion of your account and all associated data at any
                time by emailing us — we&apos;ll delete it within a reasonable
                time, except where we&apos;re required to retain billing records
                for legal or tax purposes.
              </p>
            </section>

            <section>
              <h2>7. Security</h2>
              <p>
                We use industry-standard measures — encrypted connections,
                row-level database access controls, and hashed passwords — to
                protect your data. No system is perfectly secure, but we work to
                keep your information safe.
              </p>
            </section>

            <section>
              <h2>8. Your rights</h2>
              <p>
                You can access, correct, export, or delete your data at any time
                from within Crewstash or by contacting us. Depending on where
                you live, you may have additional rights under laws like the
                GDPR or CCPA — contact us to exercise them.
              </p>
            </section>

            <section>
              <h2>9. Changes to this policy</h2>
              <p>
                If we make material changes to this policy, we&apos;ll notify
                active users by email or an in-app notice before the changes
                take effect.
              </p>
            </section>

            <section>
              <h2>10. Contact</h2>
              <p>
                Questions about this policy or your data? Email us at{" "}
                <a
                  href="mailto:hello@trycrewstash.com"
                  className="text-foreground underline underline-offset-2 hover:text-primary"
                >
                  hello@trycrewstash.com
                </a>
                . See also our{" "}
                <Link
                  href="/terms"
                  className="text-foreground underline underline-offset-2 hover:text-primary"
                >
                  Terms of Service
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
