import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { env } from "~/env";

/**
 * Bypasses RLS with the service-role key. Only for server contexts with no
 * user session to scope to — currently just the Stripe webhook route, which
 * needs to write another user's subscription row on renewal/cancellation
 * events it receives out-of-band from that user's own request.
 */
export function createServiceClient() {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  }
  return createSupabaseClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
  );
}
