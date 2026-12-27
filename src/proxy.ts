import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { FIXTURE_USER_COOKIE, FIXTURES } from "@/lib/fixtures/flag";
import {
  failFastFetch,
  SUPABASE_KEY,
  SUPABASE_URL,
} from "@/utils/supabase/config";

// This file has to live beside `app`, in src/. At the repo root Next compiled
// it but never ran it, so nothing below was enforced.

// Discover, album, artist, review, profile and search pages stay public on
// purpose — a shareable review link has to open for someone who isn't signed in.
const PRIVATE_PREFIXES = ["/feed", "/settings", "/welcome"];

export async function proxy(request: NextRequest) {
  // Reassigned by setAll, so refreshed cookies reach the page as well.
  let response = NextResponse.next({ request });

  const signedIn = FIXTURES
    ? request.cookies.has(FIXTURE_USER_COOKIE)
    : await hasSession(request, (r) => (response = r));

  const { pathname, search } = request.nextUrl;

  const redirect = (to: URL) => {
    const away = NextResponse.redirect(to);
    // Carry over refreshed or cleared session cookies.
    response.cookies.getAll().forEach((c) => away.cookies.set(c));
    return away;
  };

  if (signedIn && pathname === "/") {
    return redirect(new URL("/dashboard", request.url));
  }

  if (
    !signedIn &&
    PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    const login = new URL("/login", request.url);
    // Come back here once they're signed in.
    login.searchParams.set("next", pathname + search);
    return redirect(login);
  }

  return response;
}

async function hasSession(
  request: NextRequest,
  setResponse: (response: NextResponse) => void,
): Promise<boolean> {
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { fetch: failFastFetch },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Update the Request (so the server sees it now)…
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        const response = NextResponse.next({ request });
        // …and the Response (so the browser saves it).
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        setResponse(response);
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  return Boolean(data.user);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
