import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { FIXTURES } from "@/lib/fixtures/flag";
import { failFastFetch, SUPABASE_KEY, SUPABASE_URL } from "./config";

export async function createClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();

  if (process.env.NODE_ENV !== "production" && FIXTURES) {
    const { fixtureClient } = await import("@/lib/fixtures/supabase");
    return fixtureClient(cookieStore) as unknown as SupabaseClient;
  }

  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    global: { fetch: failFastFetch },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored: src/proxy.ts refreshes user sessions.
        }
      },
    },
  });
}
