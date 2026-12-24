// Apart from spotify.ts so the browser can have the list without the client.

/** Genres offered on Discover. Every token here was checked against the API:
 *  Spotify's `genre:` filter takes single words plus a couple of compounds,
 *  and silently returns nothing for anything else — "hip-hop", "rap",
 *  "k-pop" and "alternative" all yield 0 results, while "hip hop" works. */
export const GENRES = [
  "all",
  "pop",
  "hip hop",
  "rock",
  "r&b",
  "indie",
  "country",
  "electronic",
  "latin",
  "metal",
  "jazz",
] as const;

export type Genre = (typeof GENRES)[number];

export const asGenre = (value?: string): Genre =>
  (GENRES as readonly string[]).includes(value ?? "")
    ? (value as Genre)
    : "all";
