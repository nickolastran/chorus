import { NextResponse } from "next/server";
import { searchProfiles } from "@/lib/queries";
import { searchCatalog } from "@/lib/spotify";
import { Suggestion } from "@/lib/suggest";

/** Suggestions for the search box: a few of each kind, all public data. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ suggestions: [] });

  const [{ albums, artists, tracks }, people] = await Promise.all([
    searchCatalog(q),
    searchProfiles(q),
  ]);

  const suggestions: Suggestion[] = [
    ...albums.slice(0, 4).map((a) => ({
      id: a.id,
      group: "Albums",
      title: a.name,
      detail: a.artists[0]?.name,
      image: a.images?.[0]?.url,
      href: `/albums/${a.id}`,
    })),
    ...artists.slice(0, 3).map((a) => ({
      id: a.id,
      group: "Artists",
      title: a.name,
      image: a.images?.[0]?.url,
      href: `/artists/${a.id}`,
    })),
    ...people.slice(0, 3).map((p) => ({
      id: p.id,
      group: "People",
      title: p.display_name || p.username,
      detail: `@${p.username}`,
      href: `/u/${p.username}`,
    })),
    ...tracks
      .filter((t) => t.album)
      .slice(0, 3)
      .map((t) => ({
        id: t.id,
        group: "Songs",
        title: t.name,
        detail: t.artists[0]?.name,
        image: t.album?.images?.[0]?.url,
        href: `/albums/${t.album!.id}`,
      })),
  ];
  return NextResponse.json({ suggestions });
}
