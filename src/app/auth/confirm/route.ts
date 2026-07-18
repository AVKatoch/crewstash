import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "~/lib/supabase/server";

const SUPPORTED_TYPES = new Set(["signup", "email", "recovery", "invite"]);

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = searchParams.get("next") ?? "/onboarding";

  if (tokenHash && type && SUPPORTED_TYPES.has(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type: type as "signup" | "email" | "recovery" | "invite",
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(
        `${origin}/auth/confirm/success?next=${encodeURIComponent(next)}`,
      );
    }
  }

  return NextResponse.redirect(`${origin}/login?error=confirm_failed`);
}
