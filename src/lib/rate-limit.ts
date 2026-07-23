import { headers } from "next/headers";
import { env } from "~/env";
import { createServiceClient } from "~/lib/supabase/service";

export async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("cf-connecting-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export const RATE_LIMITS = {
  // Login, signup, and email-confirmation links — brute-force/credential-
  // stuffing surface. Keyed by IP, never by email, so an attacker can't lock
  // a specific victim out by deliberately failing their login.
  auth: { max: 5, windowMs: 15 * 60 * 1000 },
  // Everyday form submissions — generous enough not to bother a real user,
  // tight enough to blunt scripted abuse (invite spam, mass category adds).
  mutation: { max: 30, windowMs: 15 * 60 * 1000 },
  // AI-backed actions cost real money per call, so this is the tightest
  // limit of the three even though it's less exploitable than auth.
  ai: { max: 10, windowMs: 60 * 60 * 1000 },
} as const;

export interface RateLimitResult {
  allowed: boolean;
}

const ALLOW: RateLimitResult = { allowed: true };

/**
 * Sliding-window rate limit backed by Postgres — this stack has no
 * Redis/KV, and Cloudflare Workers give each isolate its own memory, so an
 * in-process counter wouldn't be shared across requests or instances. Old
 * attempts for the same key are pruned on every check, so the table stays
 * bounded without a separate cleanup job.
 *
 * Fails open (allows the request) if the service-role key isn't configured
 * — true in local dev, where blocking real usage over it isn't worth it.
 */
export async function checkRateLimit(
  key: string,
  { max, windowMs }: { max: number; windowMs: number },
): Promise<RateLimitResult> {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return ALLOW;

  const supabase = createServiceClient();
  const windowStart = new Date(Date.now() - windowMs).toISOString();

  await supabase
    .from("rate_limit_attempts")
    .delete()
    .eq("key", key)
    .lt("created_at", windowStart);

  const { count } = await supabase
    .from("rate_limit_attempts")
    .select("*", { count: "exact", head: true })
    .eq("key", key)
    .gte("created_at", windowStart);

  if ((count ?? 0) >= max) {
    return { allowed: false };
  }

  await supabase.from("rate_limit_attempts").insert({ key });
  return { allowed: true };
}
