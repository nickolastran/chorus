import type { SpotifyAlbum, SpotifyTrack } from "@/types";
import { albums, artists, genreOfArtist } from "./data";

/** Answers the handful of Spotify paths src/lib/spotify.ts asks for, in the
 *  same shapes, so everything above `api()` runs unchanged. */
export function fixtureApi(path: string): unknown {
  const url = new URL(path, "https://fixtures.invalid/");
  const parts = url.pathname.split("/").filter(Boolean);
  const [kind, id, sub] = parts;

  if (kind === "search") return search(url.searchParams);
  if (kind === "albums" && !id) {
    const ids = url.searchParams.get("ids")?.split(",") ?? [];
    return { albums: ids.map((i) => albums.find((a) => a.id === i) ?? null) };
  }
  if (kind === "albums") return albums.find((a) => a.id === id) ?? null;

  if (kind === "artists" && !id) {
    const ids = url.searchParams.get("ids")?.split(",") ?? [];
    return { artists: ids.map((i) => artists.find((a) => a.id === i) ?? null) };
  }

  const own = albums.filter((a) => a.artists[0].id === id);
  if (sub === "albums") return { items: own };
  if (sub === "top-tracks")
    return { tracks: byPopularity(own.flatMap(tracksOf)).slice(0, 10) };
  const artist = artists.find((a) => a.id === id);
  // No artist photography in the fixtures: borrow a sleeve for most of them.
  return artist ? { ...artist, images: own[0]?.images ?? [] } : null;
}

const tracksOf = (album: SpotifyAlbum): SpotifyTrack[] =>
  (album.tracks?.items ?? []).map((t) => ({ ...t, album }));

const byPopularity = <T extends { popularity?: number }>(list: T[]) =>
  [...list].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));

function search(params: URLSearchParams) {
  const raw = params.get("q") ?? "";
  const types = (params.get("type") ?? "").split(",");
  const start = Number(params.get("offset") ?? 0);
  const limit = start + Number(params.get("limit") ?? 20);

  // `genre:hip hop year:2026` runs to the next field filter.
  const genre = raw.match(/genre:(.+?)(?=\s+\w+:|$)/)?.[1];
  const text = raw
    .replace(/(genre|year|tag):.*$/, "")
    .trim()
    .toLowerCase();
  const hit = (...fields: string[]) =>
    !text || fields.some((f) => f.toLowerCase().includes(text));

  const pool = albums.filter(
    (a) => !genre || genreOfArtist(a.artists[0].id) === genre,
  );
  return {
    ...(types.includes("album") && {
      albums: {
        items: pool
          .filter((a) => hit(a.name, a.artists[0].name))
          .slice(start, limit),
      },
    }),
    ...(types.includes("artist") && {
      artists: {
        items: artists
          .filter((a) => hit(a.name))
          .map((a) => ({
            ...a,
            images: albums.find((x) => x.artists[0].id === a.id)?.images ?? [],
          }))
          .slice(start, limit),
      },
    }),
    ...(types.includes("track") && {
      tracks: {
        items: byPopularity(
          pool.flatMap(tracksOf).filter((t) => hit(t.name)),
        ).slice(start, limit),
      },
    }),
  };
}
