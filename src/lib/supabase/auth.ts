import { cache } from "react";
import { createClient } from "~/lib/supabase/server";

/**
 * Verifies the session against the Supabase Auth server rather than just
 * decoding the cookie (getSession()). There is no middleware in this app
 * (Cloudflare's OpenNext adapter only supports Edge middleware, and Next.js
 * 16's proxy.ts convention only supports the Node runtime — the two are
 * incompatible), so this is the only checkpoint standing between a request
 * and an auth-gated route. Wrapped in cache() so a layout's guard check and
 * the page's own call dedupe into one Supabase round trip per request.
 */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});
