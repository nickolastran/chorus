import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AlbumView } from "@/components/album-view";
import { Artwork } from "@/components/artwork";
import { SpotifyLink } from "@/components/spotify-link";
import { Title } from "@/components/title";
import { Tracklist } from "@/components/tracklist";
import { countRatings } from "@/lib/chorus";
import { formatRelease } from "@/lib/dates";
import { getAlbumEntries, getLikedIds } from "@/lib/queries";
import { getSession } from "@/lib/session";
import { getAlbum } from "@/lib/spotify";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const album = await getAlbum((await params).id);
  if (!album) return { title: "Album · Chorus" };
  return {
    title: `${album.name} by ${album.artists[0]?.name} · Chorus`,
    description: `Ratings and reviews of ${album.name} on Chorus.`,
  };
}

export default async function AlbumPage({ params }: Props) {
  const { id } = await params;
  const [album, { userId }, entries] = await Promise.all([
    getAlbum(id),
    getSession(),
    getAlbumEntries(id),
  ]);
  if (!album) notFound();

  const reviews = entries.filter((e) => e.body);
  const liked = await getLikedIds(
    userId,
    reviews.map((e) => e.id),
  );
  const artist = album.artists[0];
  const cover = album.images?.[0]?.url;
  const tracks = album.tracks?.items ?? [];

  return (
    <article>
      <Title className="mb-6 lg:mb-10">{album.name}</Title>
      <AlbumView
        // A different album is a different draft, timer and rating.
        key={id}
        album={{
          album_id: album.id,
          album_name: album.name,
          artist_name: artist?.name ?? "",
          artist_id: artist?.id ?? "",
          image_url: cover ?? "",
          release_date: album.release_date ?? "",
        }}
        others={countRatings(
          entries.filter((e) => e.user_id !== userId).map((e) => e.rating),
        )}
        mine={entries.find((e) => e.user_id === userId) ?? null}
        reviews={reviews}
        likedIds={[...liked]}
        signedIn={Boolean(userId)}
        header={
          <>
            <Artwork
              src={cover}
              title={album.name}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 176px, 112px"
              priority
              className="self-start lg:col-span-4 lg:row-span-2"
            />
            <div className="min-w-0 lg:col-span-8">
              {artist && (
                <Link
                  href={`/artists/${artist.id}`}
                  className="inline-flex min-h-11 items-center text-lg font-bold underline-offset-4 hover:underline lg:text-xl"
                >
                  {artist.name}
                </Link>
              )}
              <ul className="text-sm text-quiet sm:flex sm:flex-wrap sm:gap-x-6 sm:text-base">
                {album.release_date && (
                  <li>{formatRelease(album.release_date)}</li>
                )}
                {album.total_tracks && (
                  <li>
                    {album.total_tracks === 1
                      ? "1 track"
                      : `${album.total_tracks} tracks`}
                  </li>
                )}
                {album.label && <li>{album.label}</li>}
              </ul>
              <div className="mt-1 hidden sm:block">
                <SpotifyLink type="album" id={album.id} />
              </div>
            </div>
          </>
        }
        tracklist={
          <>
            <Tracklist tracks={tracks} />
            <div className="mt-4 sm:hidden">
              <SpotifyLink type="album" id={album.id} />
            </div>
          </>
        }
      />
    </article>
  );
}
