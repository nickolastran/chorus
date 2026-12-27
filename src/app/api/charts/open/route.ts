import { NextResponse } from "next/server";
import { findAlbumId } from "@/lib/charts";

/** Opens a chart row: the album's page, or a search when Spotify has nothing
 *  that is clearly the same record. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const read = (key: string) => (searchParams.get(key) ?? "").slice(0, 200);
  const [title, artist] = [read("title"), read("artist")];
  const id =
    title && artist
      ? await findAlbumId(
          read("kind") === "songs" ? "songs" : "albums",
          title,
          artist,
        )
      : null;
  return NextResponse.redirect(
    id
      ? `${origin}/albums/${id}`
      : `${origin}/search?q=${encodeURIComponent(`${title} ${artist}`.trim())}`,
  );
}
