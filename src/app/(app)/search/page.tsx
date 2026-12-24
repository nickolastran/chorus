import { Heading } from "@/components/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { AlbumCard } from "@/components/album-card";
import { Artwork } from "@/components/artwork";
import { Avatar } from "@/components/avatar";
import { MusicList } from "@/components/music-row";
import { SearchBox } from "@/components/search-box";
import { Button } from "@/components/ui/button";
import { getRatingsFor, searchProfiles } from "@/lib/queries";
import { searchCatalog } from "@/lib/spotify";

export const metadata: Metadata = { title: "Search · Chorus" };

type Props = { searchParams: Promise<{ q?: string }> };

const GRID = "grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-6";
const PLACEHOLDER = "Albums, artists, people, songs";

export default async function SearchPage({ searchParams }: Props) {
  const q = (await searchParams).q?.trim() ?? "";

  if (!q) {
    return (
      <div className="max-w-2xl">
        <h1 className="mb-5 type-page">Search</h1>
        <SearchBox label="Search Chorus" placeholder={PLACEHOLDER} />
        <p className="mt-5 mb-4 text-lg">
          Find an album to rate, an artist, or someone whose taste you know.
        </p>
        <Button asChild variant="outline">
          <Link href="/dashboard">Browse new albums</Link>
        </Button>
      </div>
    );
  }

  const [{ albums, artists, tracks }, people] = await Promise.all([
    searchCatalog(q),
    searchProfiles(q),
  ]);
  const ratings = await getRatingsFor(albums.map((a) => a.id));
  const songs = tracks.map((t) => ({
    id: t.id,
    albumId: t.album?.id,
    title: t.name,
    artist: t.artists[0]?.name ?? "Unknown artist",
    image: t.album?.images?.[0]?.url,
  }));
  const empty = !albums.length && !artists.length && !people.length;

  return (
    <div className="space-y-12">
      <div>
        <h1 className="type-page">
          <span className="sr-only">Results for </span>“{q}”
        </h1>
        <SearchBox
          key={q}
          label="Search again"
          placeholder={PLACEHOLDER}
          defaultValue={q}
          className="mt-5 md:hidden"
        />
      </div>

      {empty && !songs.length && (
        <div>
          <p className="mb-5 max-w-prose text-lg">
            Nothing matched. Check the spelling, or search for the artist
            instead of the album.
          </p>
          <Button asChild>
            <Link href="/dashboard">Browse new albums</Link>
          </Button>
        </div>
      )}

      {albums.length > 0 && (
        <Group title="Albums">
          <div className={GRID}>
            {albums.slice(0, 12).map((a) => (
              <AlbumCard
                key={a.id}
                id={a.id}
                title={a.name}
                subtitle={a.artists[0]?.name}
                image={a.images?.[0]?.url}
                rating={ratings.get(a.id)}
              />
            ))}
          </div>
        </Group>
      )}

      {artists.length > 0 && (
        <Group title="Artists">
          <div className={GRID}>
            {artists.slice(0, 6).map((a) => (
              <Link key={a.id} href={`/artists/${a.id}`} className="group">
                <Artwork
                  src={a.images?.[0]?.url}
                  title={a.name}
                  alt=""
                  sizes="(min-width: 768px) 200px, 33vw"
                />
                <span className="mt-2 line-clamp-2 text-sm leading-snug font-semibold sm:text-base sm:leading-snug">
                  <span className="drawn">{a.name}</span>
                </span>
              </Link>
            ))}
          </div>
        </Group>
      )}

      {people.length > 0 && (
        <Group title="People">
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/u/${p.username}`}
                  className="group flex min-h-14 items-center gap-3 py-2"
                >
                  <Avatar url={p.avatar_url} name={p.username} size={44} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      <span className="drawn">
                        {p.display_name || p.username}
                      </span>
                    </span>
                    <span className="block truncate text-sm text-quiet">
                      @{p.username}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Group>
      )}

      <MusicList title="Songs" items={songs} wide />
    </div>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title}>
      <Heading className="mb-4">{title}</Heading>
      {children}
    </section>
  );
}
