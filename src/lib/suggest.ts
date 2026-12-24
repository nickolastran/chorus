/** One suggestion under a search box. */
export interface Suggestion {
  id: string;
  /** Heading it is listed under. */
  group: string;
  title: string;
  detail?: string;
  image?: string | null;
  href?: string;
}

/** Fetches suggestions for what has been typed so far. */
export const suggestFrom =
  (path: string) =>
  async (query: string, signal: AbortSignal): Promise<Suggestion[]> => {
    const res = await fetch(`${path}?q=${encodeURIComponent(query)}`, {
      signal,
    });
    if (!res.ok) throw new Error(`Suggestions failed: ${res.status}`);
    return (await res.json()).suggestions;
  };
