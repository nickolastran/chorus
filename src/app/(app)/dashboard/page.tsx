import { Suspense } from "react";
import Link from "next/link";
import { AlbumCard } from "@/components/album-card";
import { Artwork } from "@/components/artwork";
import { GenreSelector } from "@/components/genre-selector";
import { MusicList } from "@/components/music-row";
import { Button } from "@/components/ui/button";
import { getChart, type ChartKind } from "@/lib/charts";
import { HOME } from "@/lib/countries";
import { asGenre, type Genre } from "@/lib/genres";
import {
  getNewAlbums,
  getNewSongs,
  getTopAlbums,
  getTopSongs,
} from "@/lib/spotify";
import { MusicItem } from "@/types";

export const metadata = { title: "Discover · Chorus" };

type Props = { searchParams: Promise<{ genre?: string }> };

const GRID = "grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-6";
const COVERS = 18;
/** Whole rows only: six go beside the lead, then six to a row, or three on a
 *  phone. A stray cover on its own looks like something failed to load. */
const wholeRows = (albums: MusicItem[]) =>
  albums.slice(0, Math.min(COVERS, Math.floor(albums.length / 6) * 6 || 6));

export default async function DashboardPage({ searchParams }: Props) {
  const genre = asGenre((await searchParams).genre);
  return (
    <>
      <h1 className="mb-4 type-page">Discover</h1>
      <GenreSelector active={genre} />
      <div className="mt-6 lg:mt-8">
        <Suspense key={genre} fallback={<Skeleton />}>
          <Discovery genre={genre} />
        </Suspense>
      </div>
    </>
  );
}

/** What people here are playing. The chart has no genres, so a genre falls
 *  back to Spotify's popularity, as does everything if the chart is down. */
async function popular(kind: ChartKind, genre: Genre) {
  const { items } =
    genre === "all" ? await getChart(HOME, kind) : { items: [] };
  if (items.length > 0) {
    return {
      items,
      more: { href: `/charts?type=${kind}`, label: "See the US top 100" },
    };
  }
  return {
    items: await (kind === "songs" ? getTopSongs : getTopAlbums)(genre),
  };
}

async function Discovery({ genre }: { genre: Genre }) {
  const [newAlbums, newSongs, topSongs, topAlbums] = await Promise.all([
    getNewAlbums(genre),
    getNewSongs(genre),
    popular("songs", genre),
    popular("albums", genre),
  ]);
  const [lead, ...rest] = newAlbums;

  if (!lead && topSongs.items.length === 0) {
    return (
      <p className="max-w-prose text-lg">
        No releases came back from Spotify. Pick another genre, or try again in
        a few minutes.
      </p>
    );
  }

  return (
    <div className="space-y-14 lg:space-y-20">
      {lead && (
        <section aria-label="New albums">
          <h2 className="sr-only">New albums</h2>
          <div className={GRID}>
            <Lead album={lead} />
            {wholeRows(rest).map((a) => (
              <AlbumCard
                key={a.id}
                id={a.id}
                title={a.title}
                subtitle={a.artist}
                image={a.image}
              />
            ))}
          </div>
        </section>
      )}
      <div className="grid gap-x-6 gap-y-14 md:grid-cols-3 lg:gap-x-10">
        <MusicList title="Popular songs" {...topSongs} />
        <MusicList title="Popular albums" {...topAlbums} />
        <MusicList title="New songs" items={newSongs} />
      </div>
    </div>
  );
}

/** The most popular new album, given the room of nine covers. */
function Lead({ album }: { album: MusicItem }) {
  return (
    <div className="unfold col-span-3 yellow-field flex flex-col justify-between gap-6 rounded-[4px] p-4 md:row-span-2 lg:rounded-[8px] lg:p-6">
      <h3 className="line-clamp-4 rise type-title text-[clamp(1.875rem,3.6vw,3.25rem)]">
        {album.title}
      </h3>
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-end gap-4 lg:gap-6">
        <Artwork
          src={album.image}
          title={album.title}
          sizes="(min-width: 768px) 25vw, 60vw"
          priority
        />
        <div>
          <p className="text-lg leading-tight font-bold wrap-anywhere">
            {album.artist}
          </p>
          <p className="mt-1 mb-4 text-sm">The most popular new release</p>
          <Button asChild className="px-3 lg:px-5">
            <Link href={`/albums/${album.id}`}>Rate it</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div role="status" aria-label="Loading albums" className={GRID}>
      <div className="col-span-3 aspect-[4/5] rounded-[4px] bg-ink/10 sm:aspect-[4/3] md:row-span-2 md:aspect-auto lg:rounded-[8px]" />
      {Array.from({ length: COVERS }, (_, i) => (
        <div key={i}>
          <div className="aspect-square rounded-[4px] bg-ink/10 lg:rounded-[8px]" />
          <div className="mt-2 h-10 w-3/4 bg-ink/10 sm:h-12" />
        </div>
      ))}
    </div>
  );
}
