import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { getSession } from "@/lib/session";

const DAY = 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // A confirmation link or a first Google sign-in: not set up yet.
      const age = Date.now() - Date.parse(data?.user?.created_at ?? "");
      const { profile } = await getSession();
      if (age < DAY && profile && !profile.display_name) {
        return NextResponse.redirect(
          `${origin}/welcome?next=${encodeURIComponent(next)}`,
        );
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
