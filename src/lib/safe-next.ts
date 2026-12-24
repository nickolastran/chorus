/** Where to go after logging in. `next` comes from the URL, so anyone can
 *  write it: only a path on this site is allowed through. Resolving it the way
 *  a browser would catches `//evil.example`, `/\evil.example` and friends. */
export function safeNext(
  next: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!next?.startsWith("/")) return fallback;
  const base = "https://chorus.invalid";
  try {
    const url = new URL(next, base);
    const path = url.pathname + url.search + url.hash;
    // "/.//evil.example" is same-origin here but normalises to "//evil.example".
    return url.origin === base && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}
