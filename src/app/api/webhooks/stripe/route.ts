import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { env } from "~/env";
import { getStripe, periodEndOf } from "~/lib/stripe";
import { createServiceClient } from "~/lib/supabase/service";

export async function POST(request: Request) {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      "Stripe webhook received but webhook secret or service role key is not configured",
    );
    return NextResponse.json({ error: "not configured" }, { status: 500 });
  }

  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing signature" }, { status: 400 });
  }

  const stripe = getStripe();
  let event: import("stripe").Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const supabase = createServiceClient();

  switch (event.type) {
    case "customer.subscription.updated":
    case "customer.subscription.created": {
      const subscription = event.data.object;
      await supabase
        .from("subscriptions")
        .update({
          stripe_subscription_id: subscription.id,
          status: subscription.status === "active" ? "active" : "inactive",
          current_period_end: periodEndOf(subscription),
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_customer_id", subscription.customer as string);
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      await supabase
        .from("subscriptions")
        .update({
          status: "canceled",
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_customer_id", subscription.customer as string);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
