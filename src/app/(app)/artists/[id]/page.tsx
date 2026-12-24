import { Heading } from "@/components/heading";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getArtist, getArtistAlbums, getArtistTopTracks } from "@/lib/spotify";
import { getRatingsFor } from "@/lib/queries";
import { AlbumCard } from "@/components/album-card";
import { Artwork } from "@/components/artwork";
import { MusicList } from "@/components/music-row";
import { SpotifyLink } from "@/components/spotify-link";
import { Title } from "@/components/title";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const artist = await getArtist((await params).id);
  return { title: artist ? `${artist.name} · Chorus` : "Artist · Chorus" };
}

export default async function ArtistPage({ params }: Props) {
  const { id } = await params;
  const [artist, albums, topTracks] = await Promise.all([
    getArtist(id),
    getArtistAlbums(id),
    getArtistTopTracks(id),
  ]);
  if (!artist) notFound();

  const ratings = await getRatingsFor(albums.map((a) => a.id));

  const songs = topTracks.flatMap((t, i) =>
    t.album
      ? {
          id: t.id,
          albumId: t.album.id,
          title: t.name,
          artist: t.album.name,
          image: t.album.images?.[0]?.url,
          rank: i + 1,
        }
      : [],
  );

  return (
    <article>
      <Title className="mb-6 lg:mb-10">{artist.name}</Title>
      <div className="grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
        <header className="grid grid-cols-[8rem_minmax(0,1fr)] items-end gap-x-4 self-start sm:grid-cols-[11rem_minmax(0,1fr)] lg:col-span-4 lg:block">
          <Artwork
            src={artist.images?.[0]?.url}
            title={artist.name}
            alt={artist.name}
            sizes="(min-width: 1024px) 400px, 176px"
            priority
          />
          <div className="lg:mt-5">
            {artist.genres?.length ? (
              <p className="text-lg leading-snug font-semibold first-letter:uppercase">
                {artist.genres.slice(0, 3).join(", ")}
              </p>
            ) : null}
            {artist.followers && (
              <p className="mt-1 text-quiet">
                {artist.followers.total.toLocaleString("en-US")} followers on
                Spotify
              </p>
            )}
            <SpotifyLink type="artist" id={id} />
          </div>
        </header>
        <div className="lg:col-span-8">
          <MusicList title="Popular songs" items={songs} wide />
        </div>
        <section aria-labelledby="albums" className="lg:col-span-12">
          <Heading id="albums" className="mb-5">
            Albums and singles
          </Heading>
          {albums.length === 0 ? (
            <p>Spotify lists no releases for {artist.name} yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-6">
              {albums.map((a) => (
                <AlbumCard
                  key={a.id}
                  id={a.id}
                  title={a.name}
                  subtitle={a.release_date?.slice(0, 4)}
                  image={a.images?.[0]?.url}
                  rating={ratings.get(a.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
