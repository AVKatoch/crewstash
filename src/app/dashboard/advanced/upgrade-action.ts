"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "~/env";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getStripe, periodEndOf, stripeConfigured } from "~/lib/stripe";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import { createServiceClient } from "~/lib/supabase/service";

async function siteOrigin() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

export async function startCheckout() {
  const user = await getUser();
  if (!user?.email) redirect("/login");
  if (!stripeConfigured()) redirect("/dashboard/advanced?checkout=unavailable");

  const { allowed } = await checkRateLimit(
    `checkout:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) redirect("/dashboard/advanced?checkout=unavailable");

  const stripe = getStripe();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("owner_id", user.id)
    .maybeSingle();

  let customerId = existing?.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      metadata: { supabase_user_id: user.id },
    });
    customerId = customer.id;
    await createServiceClient().from("subscriptions").upsert(
      {
        owner_id: user.id,
        stripe_customer_id: customerId,
        status: "inactive",
      },
      { onConflict: "owner_id" },
    );
  }

  const origin = await siteOrigin();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price: env.STRIPE_PRO_PRICE_ID, quantity: 1 }],
    success_url: `${origin}/dashboard/advanced?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/dashboard/advanced?checkout=cancel`,
    // The Stripe account has Managed Payments on, which requires a tax code
    // per product; this app doesn't need Stripe to handle tax, so opt out
    // for this session rather than tagging the product with a tax code.
    managed_payments: { enabled: false },
  });

  if (!session.url) redirect("/dashboard/advanced?checkout=error");
  redirect(session.url);
}

export async function confirmCheckout(sessionId: string) {
  const user = await getUser();
  if (!user) return;
  if (!stripeConfigured()) return;

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["subscription"],
  });

  if (session.client_reference_id !== user.id) return;
  const subscription = session.subscription;
  if (!subscription || typeof subscription === "string") return;

  await createServiceClient()
    .from("subscriptions")
    .update({
      stripe_subscription_id: subscription.id,
      status: subscription.status === "active" ? "active" : "inactive",
      current_period_end: periodEndOf(subscription),
      updated_at: new Date().toISOString(),
    })
    .eq("owner_id", user.id);
}
