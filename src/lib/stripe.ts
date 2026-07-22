import Stripe from "stripe";
import { env } from "~/env";

export function stripeConfigured(): boolean {
  return !!env.STRIPE_SECRET_KEY && !!env.STRIPE_PRO_PRICE_ID;
}

export function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  return new Stripe(env.STRIPE_SECRET_KEY);
}

/**
 * The current-period-end field moved from the subscription object onto its
 * line items in newer Stripe API versions; check both so this keeps working
 * either way rather than depending on exactly which shape came back.
 */
export function periodEndOf(subscription: unknown): string | null {
  const raw = subscription as {
    current_period_end?: number;
    items?: { data?: { current_period_end?: number }[] };
  };
  const ts = raw.current_period_end ?? raw.items?.data?.[0]?.current_period_end;
  return ts ? new Date(ts * 1000).toISOString() : null;
}
