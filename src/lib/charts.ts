// src/lib/charts.ts
//
// The most played albums and songs in a country. Spotify keeps its own charts
// from apps, so these are Apple Music's: a public feed, no key, 100 long.
// Apple's ids mean nothing to Spotify, so a row links to /api/charts/open,
// which looks the album up only when somebody asks for it.

import { FIXTURES } from "@/lib/fixtures/flag";
import { searchCatalog } from "@/lib/spotify";
import { MusicItem } from "@/types";

export type ChartKind = "albums" | "songs";

interface Feed {
  updated: string;
  results: { name: string; artistName: string; artworkUrl100?: string }[];
}

export async function getChart(
  country: string,
  kind: ChartKind,
): Promise<{ items: MusicItem[]; updated: string | null }> {
  const feed = await getFeed(country, kind).catch((error) => {
    console.error(`Chart ${country}/${kind} failed: ${error}`);
    return null;
  });
  if (!feed) return { items: [], updated: null };
  return {
    updated: feed.updated,
    items: feed.results.map(({ name, artistName, artworkUrl100 }, i) => ({
      id: `${kind}-${i}`,
      href: `/api/charts/open?${new URLSearchParams({ kind, title: name, artist: artistName })}`,
      title: name,
      artist: artistName,
      image: artworkUrl100?.replace("100x100", "200x200"),
      rank: i + 1,
    })),
  };
}

async function getFeed(country: string, kind: ChartKind): Promise<Feed> {
  if (process.env.NODE_ENV !== "production" && FIXTURES) {
    const { fixtureChart } = await import("@/lib/fixtures/charts");
    return fixtureChart(country, kind);
  }
  const res = await fetch(
    `https://rss.marketingtools.apple.com/api/v2/${country}/music/most-played/100/${kind}.json`,
    { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) },
  );
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()).feed;
}

// ------------------------------------------------------- finding it on Spotify

const plain = (text: string) =>
  text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Apple writes "Title (Deluxe) [2022 Mix] - EP" where Spotify may not. */
const bare = (title: string) =>
  title
    .replace(/\s*[([].*?[)\]]/g, "")
    .replace(/\s+-\s+.*$/, "")
    .trim() || title;

/** The Spotify album for a chart row, or null when nothing is a sure match. */
export async function findAlbumId(
  kind: ChartKind,
  title: string,
  artist: string,
): Promise<string | null> {
  const by = plain(artist);
  for (const query of [
    `${title} ${artist}`,
    `${bare(title)} ${artist}`,
    bare(title),
  ]) {
    const { albums, tracks } = await searchCatalog(query);
    const found =
      kind === "albums"
        ? albums.map((a) => ({ id: a.id, name: a.name, artists: a.artists }))
        : tracks.map((t) => ({
            id: t.album?.id,
            name: t.name,
            artists: t.artists,
          }));
    const right = found.filter(
      (f) =>
        f.id &&
        plain(bare(f.name)) === plain(bare(title)) &&
        f.artists.some((a) => {
          const name = plain(a.name);
          return name && (by.includes(name) || name.includes(by));
        }),
    );
    // The same edition if it is there, otherwise the first of any.
    const best = right.find((f) => plain(f.name) === plain(title)) ?? right[0];
    if (best?.id) return best.id;
  }
  return null;
}
