import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FIXTURE_ME, FIXTURE_USER_COOKIE } from "@/lib/fixtures/flag";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

export function createClient(): SupabaseClient {
  // Set by next.config.ts, and only in development with CHORUS_FIXTURES=1.
  if (process.env.NEXT_PUBLIC_CHORUS_FIXTURES === "1")
    return { auth: fixtureAuth } as unknown as SupabaseClient;
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
}

const signIn = () => {
  document.cookie = `${FIXTURE_USER_COOKIE}=${FIXTURE_ME}; path=/`;
};

/** Any details log you in as Mara, except the password "wrong". Signing up
 *  with an address starting "confirm" behaves as if confirmation is on. */
const fixtureAuth = {
  signInWithPassword: async ({ password }: { password: string }) => {
    if (password === "wrong")
      return { data: {}, error: { message: "Invalid login credentials" } };
    signIn();
    return { data: {}, error: null };
  },
  signUp: async ({ email }: { email: string }) => {
    if (email.startsWith("confirm"))
      return { data: { session: null }, error: null };
    signIn();
    return { data: { session: {} }, error: null };
  },
  signInWithOAuth: async ({ options }: { options: { redirectTo: string } }) => {
    const url = new URL(options.redirectTo);
    url.searchParams.set("code", "fixture");
    window.location.assign(url);
    return { data: {}, error: null };
  },
};
