import { type NextRequest, NextResponse } from "next/server";
import { getUserStartup } from "~/lib/startup";
import { createClient } from "~/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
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
