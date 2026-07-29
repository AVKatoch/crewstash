"use server";

import { revalidatePath } from "next/cache";
import { checkRateLimit, RATE_LIMITS } from "~/lib/rate-limit";
import { getStripe, stripeConfigured } from "~/lib/stripe";
import { getUser } from "~/lib/supabase/auth";
import { createClient } from "~/lib/supabase/server";
import { createServiceClient } from "~/lib/supabase/service";

export async function cancelSubscription() {
  const user = await getUser();
  if (!user) return;
  if (!stripeConfigured()) return;

  const { allowed } = await checkRateLimit(
    `billing:${user.id}`,
    RATE_LIMITS.mutation,
  );
  if (!allowed) return;

  const supabase = await createClient();
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!sub?.stripe_subscription_id) return;

  const stripe = getStripe();
  await stripe.subscriptions.cancel(sub.stripe_subscription_id);

  await createServiceClient()
    .from("subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("owner_id", user.id);

  revalidatePath("/dashboard", "layout");
}
