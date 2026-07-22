import { cache } from "react";
import { createClient } from "~/lib/supabase/server";

export interface Subscription {
  id: string;
  owner_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string | null;
  status: "inactive" | "active" | "past_due" | "canceled";
  current_period_end: string | null;
}

export const getSubscription = cache(
  async (ownerId: string): Promise<Subscription | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("owner_id", ownerId)
      .maybeSingle();
    return data;
  },
);

export function isPro(subscription: Subscription | null): boolean {
  return subscription?.status === "active";
}
