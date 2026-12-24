/** `.invalid` is reserved and never resolves, so a checkout with no Supabase
 *  keys takes the same signed-out path as one whose project is gone. */
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://supabase.invalid";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "none";

/** supabase-js retries network failures with backoff: seconds for a query and
 *  about 25 for a stale login cookie. If the host does not exist at all, no
 *  retry can help, so answer with a status it treats as final. Anything else
 *  (a timeout, a dropped connection) still gets the normal retries. */
export const failFastFetch: typeof fetch = async (input, init) => {
  try {
    return await fetch(input, init);
  } catch (error) {
    const code = (error as { cause?: { code?: string } }).cause?.code;
    if (code !== "ENOTFOUND") throw error;
    return Response.json(
      { message: "The Supabase host does not exist." },
      { status: 410 },
    );
  }
};
