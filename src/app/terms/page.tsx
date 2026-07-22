import Link from "next/link";
import { StickyNav } from "~/components/landing/sticky-nav";

export default function TermsPage() {
  return (
    <div className="isolate min-h-screen bg-background text-foreground">
      <StickyNav />
      <main className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[720px]">
          <p className="mb-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Legal
          </p>
          <h1 className="mb-3 text-[clamp(1.9rem,3vw,2.4rem)] font-extrabold tracking-tight text-balance">
            Terms of Service
          </h1>
          <p className="mb-10 text-sm text-muted-foreground">
            Last updated July 22, 2026
          </p>

          <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground [&_h2]:mt-2 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
            <section>
              <h2>1. Agreement to these terms</h2>
              <p>
                These Terms of Service (&quot;Terms&quot;) govern your access to
                and use of Crewstash, a cash runway simulator for startup
                founders, operated at trycrewstash.com (&quot;Crewstash,&quot;
                &quot;we,&quot; &quot;us&quot;). By creating an account or using
                Crewstash, you agree to these Terms. If you don&apos;t agree,
                don&apos;t use Crewstash.
              </p>
            </section>

            <section>
              <h2>2. What Crewstash is — and isn&apos;t</h2>
              <p>
                Crewstash helps you model your startup&apos;s cash runway based
                on figures you enter yourself: starting capital, planned spend,
                and revenue categories. Every number Crewstash shows you — burn
                rate, runway, model confidence, scenario comparisons, and any
                AI-generated commentary — is a projection derived from your
                inputs, not financial, legal, tax, or investment advice.
                You&apos;re solely responsible for decisions you make using
                Crewstash.
              </p>
            </section>

            <section>
              <h2>3. Accounts</h2>
              <p>
                You need an account to use Crewstash. You&apos;re responsible
                for keeping your login credentials secure and for all activity
                under your account. Tell us right away if you suspect
                unauthorized access. You must be at least 18 to create an
                account.
              </p>
            </section>

            <section>
              <h2>4. Team and collaborator access</h2>
              <p>
                Account owners can invite collaborators (for example,
                co-founders) to view or edit a startup&apos;s data. If
                you&apos;re an owner, you&apos;re responsible for who you invite
                and what access level you grant them. If you&apos;re invited as
                a collaborator, your access can be changed or revoked by the
                owner at any time.
              </p>
            </section>

            <section>
              <h2>5. Subscriptions and billing</h2>
              <p>
                Crewstash offers a free plan and a paid &quot;Pro&quot; plan
                billed monthly through Stripe. By subscribing, you authorize us
                to charge your payment method on a recurring basis until you
                cancel. You can cancel anytime from Settings; cancellation takes
                effect immediately and we don&apos;t provide prorated refunds
                for partial billing periods. We may change pricing with advance
                notice to active subscribers.
              </p>
            </section>

            <section>
              <h2>6. Acceptable use</h2>
              <ul>
                <li>
                  Don&apos;t use Crewstash to store data you don&apos;t have the
                  right to store.
                </li>
                <li>
                  Don&apos;t attempt to access another user&apos;s account or
                  data without authorization.
                </li>
                <li>
                  Don&apos;t use Crewstash to build a competing product by
                  scraping or reverse-engineering it.
                </li>
                <li>
                  Don&apos;t interfere with Crewstash&apos;s infrastructure or
                  attempt to bypass usage limits.
                </li>
              </ul>
            </section>

            <section>
              <h2>7. Your data</h2>
              <p>
                You own the startup and financial data you enter into Crewstash.
                We use it to provide the service — see our{" "}
                <Link
                  href="/privacy"
                  className="text-foreground underline underline-offset-2 hover:text-primary"
                >
                  Privacy Policy
                </Link>{" "}
                for details on what we collect and how it&apos;s handled. You
                can request deletion of your account and data at any time by
                contacting us.
              </p>
            </section>

            <section>
              <h2>8. Disclaimers and limitation of liability</h2>
              <p>
                Crewstash is provided &quot;as is&quot; without warranties of
                any kind. We don&apos;t guarantee the accuracy of any
                projection, forecast, or AI-generated output. To the maximum
                extent permitted by law, Crewstash and its operators aren&apos;t
                liable for any indirect, incidental, or consequential damages
                arising from your use of the service, including decisions made
                based on runway projections.
              </p>
            </section>

            <section>
              <h2>9. Termination</h2>
              <p>
                You can stop using Crewstash and delete your account at any
                time. We may suspend or terminate accounts that violate these
                Terms or that we reasonably believe pose a risk to the service
                or other users.
              </p>
            </section>

            <section>
              <h2>10. Changes to these terms</h2>
              <p>
                We may update these Terms as Crewstash evolves. If we make
                material changes, we&apos;ll notify active users by email or an
                in-app notice before the changes take effect.
              </p>
            </section>

            <section>
              <h2>11. Contact</h2>
              <p>
                Questions about these Terms? Reach us at{" "}
                <a
                  href="mailto:hello@trycrewstash.com"
                  className="text-foreground underline underline-offset-2 hover:text-primary"
                >
                  hello@trycrewstash.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
