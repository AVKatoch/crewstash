import { cookies } from "next/headers";
import { cache } from "react";
import { createClient } from "~/lib/supabase/server";

export interface Startup {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  industry: string | null;
  funding_stage: string | null;
  fiscal_start_month: number;
  cash_balance: number;
  scenario_mode: "base" | "conservative" | "growth";
  include_contractor_spend: boolean;
  include_planned_hires: boolean;
  conservative_hiring: boolean;
  notify_low_runway: boolean;
  notify_weekly_digest: boolean;
  low_runway_notified_at: string | null;
  viability_verdict: "promising" | "needs_validation" | "high_risk" | null;
  viability_summary: string | null;
  created_at: string;
}

export type CollaboratorRole = "owner" | "viewer" | "editor";

export const ACTIVE_STARTUP_COOKIE = "active_startup_id";

export async function setActiveStartupCookie(startupId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_STARTUP_COOKIE, startupId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

/** Every startup this user owns, oldest first. A user can own more than
 * one — this is the source of truth for the startup switcher. */
export const getUserStartups = cache(
  async (userId: string): Promise<Startup[]> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("startups")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true });
    return data ?? [];
  },
);

/** The user's *active* owned startup — whichever the active-startup cookie
 * points to, or the first one if unset/stale. Kept as a single-result
 * lookup (same shape as before multi-startup support existed) so every
 * existing call site that expects "the" startup keeps working unchanged. */
export const getUserStartup = cache(
  async (userId: string): Promise<Startup | null> => {
    const startups = await getUserStartups(userId);
    if (startups.length === 0) return null;

    const cookieStore = await cookies();
    const activeId = cookieStore.get(ACTIVE_STARTUP_COOKIE)?.value;
    return startups.find((s) => s.id === activeId) ?? startups[0] ?? null;
  },
);

/**
 * Resolves the startup a user can access — as owner, or as an invited
 * collaborator. If a collaborator's invite hasn't been claimed yet (created
 * before they had an account), this claims it by attaching their user_id the
 * first time they're resolved, so future lookups match on user_id directly.
 */
export const getAccessibleStartup = cache(
  async (
    userId: string,
    email: string | undefined,
  ): Promise<{ startup: Startup; role: CollaboratorRole } | null> => {
    const owned = await getUserStartup(userId);
    if (owned) return { startup: owned, role: "owner" };

    const supabase = await createClient();
    const { data: invites } = await supabase
      .from("startup_collaborators")
      .select("id, startup_id, role, user_id")
      .or(`user_id.eq.${userId}${email ? `,invited_email.eq.${email}` : ""}`)
      .limit(1);

    const invite = invites?.[0];
    if (!invite) return null;

    if (!invite.user_id) {
      await supabase
        .from("startup_collaborators")
        .update({ user_id: userId })
        .eq("id", invite.id);
    }

    const { data: startup } = await supabase
      .from("startups")
      .select("*")
      .eq("id", invite.startup_id)
      .maybeSingle();

    if (!startup) return null;
    return { startup, role: invite.role as CollaboratorRole };
  },
);
