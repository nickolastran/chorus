import { albums } from "./data";

/** Sample charts in the feed's own shape. Each country starts elsewhere in the
 *  list, so switching visibly changes something. */
export function fixtureChart(country: string, kind: "albums" | "songs") {
  const all = albums.flatMap((a) => {
    const row = {
      artistName: a.artists[0].name,
      artworkUrl100: a.images[0]?.url,
    };
    return kind === "albums"
      ? [{ ...row, name: a.name }]
      : (a.tracks?.items ?? [])
          .slice(0, 4)
          .map((t) => ({ ...row, name: t.name }));
  });
  const from = (country.charCodeAt(0) * country.charCodeAt(1)) % all.length;
  return {
    updated: new Date().toUTCString(),
    results: [...all.slice(from), ...all.slice(0, from)].slice(0, 100),
  };
}
