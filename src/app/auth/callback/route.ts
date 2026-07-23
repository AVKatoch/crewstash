import { type NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp, RATE_LIMITS } from "~/lib/rate-limit";
import { getUserStartup } from "~/lib/startup";
import { createClient } from "~/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  const ip = await getClientIp();
  const { allowed } = await checkRateLimit(
    `auth-callback:${ip}`,
    RATE_LIMITS.auth,
  );

  if (allowed && code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const startup = await getUserStartup(data.user.id);
      return NextResponse.redirect(
        `${origin}${startup ? "/dashboard" : "/onboarding"}`,
      );
    }
  }

  return NextResponse.redirect(`${origin}/login?error=confirm_failed`);
}
