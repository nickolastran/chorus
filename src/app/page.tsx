import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { BottomBar } from "@/components/bottom-bar";
import { Footer } from "@/components/footer";
import { GenreSelector } from "@/components/genre-selector";
import { MusicRow } from "@/components/music-row";
import { ReviewCard } from "@/components/review-card";
import { Shelf } from "@/components/shelf";
import { SiteNav } from "@/components/site-nav";
import { TryRating } from "@/components/try-rating";
import { Button } from "@/components/ui/button";
import { countRatings } from "@/lib/chorus";
import { getAlbumEntries, getRecentReviews } from "@/lib/queries";
import { getNewAlbums, getTopAlbums, getTopSongs } from "@/lib/spotify";

// Counts and charts change by the hour, not the build.
export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [reviews, popular, fresh, songs] = await Promise.all([
    getRecentReviews(6),
    getTopAlbums(),
    getNewAlbums(),
    getTopSongs(),
  ]);

  // The banner shows an album people here are talking about: whichever recently
  // reviewed one has the most ratings. Before there are any, the most popular.
  const talked = await Promise.all(
    [...new Map(reviews.map((r) => [r.album_id, r])).values()].map(
      async (r) => ({
        albumId: r.album_id,
        title: r.album_name,
        artist: r.artist_name,
        image: r.image_url ?? undefined,
        counts: countRatings(
          (await getAlbumEntries(r.album_id)).map((e) => e.rating),
        ),
      }),
    ),
  );
  const size = (a: { counts: number[] }) => a.counts.reduce((x, y) => x + y, 0);
  const featured =
    talked.sort((a, b) => size(b) - size(a))[0] ??
    (popular[0]?.albumId && {
      ...popular[0],
      albumId: popular[0].albumId,
      counts: countRatings([]),
    });

  return (
    <div className="always-dark min-h-dvh bg-ground text-ink">
      <SiteNav profile={null} />
      <main className="mx-auto max-w-330 space-y-12 px-4 pt-4 pb-16 sm:px-6 md:pt-6">
        <section className="unfold yellow-field grid gap-x-12 gap-y-8 rounded-[8px] p-4 sm:p-6 lg:grid-cols-2 lg:p-10">
          <div className="flex flex-col items-start justify-between gap-6">
            <h1 className="rise type-title text-[clamp(2.125rem,4.4vw,4rem)]">
              Keep a diary of every album you hear
            </h1>
            <div>
              <p className="max-w-md text-lg">
                Rate albums out of five, write reviews, and follow people whose
                taste you trust.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/signup">Create an account</Link>
                </Button>
                {reviews.length > 0 && (
                  <Button asChild variant="outline">
                    <Link href="#reviews">Read reviews</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
          {featured && (
            <div>
              <Link
                href={`/albums/${featured.albumId}`}
                className="group mb-4 grid grid-cols-[6rem_minmax(0,1fr)] items-end gap-4"
              >
                <Artwork
                  src={featured.image}
                  title={featured.title}
                  sizes="96px"
                  priority
                />
                <span>
                  <span className="line-clamp-3 text-lg font-bold">
                    <span className="drawn">{featured.title}</span>
                  </span>
                  <span className="block">{featured.artist}</span>
                </span>
              </Link>
              <TryRating
                albumId={featured.albumId}
                title={featured.title}
                counts={featured.counts}
              />
            </div>
          )}
        </section>

        <GenreSelector active="all" />
        <Shelf
          title="Popular albums"
          items={popular.slice(0, 21)}
          href="/dashboard"
        />
        <Shelf
          title="New albums"
          items={fresh.slice(0, 21)}
          href="/dashboard"
        />

        {songs.length > 0 && (
          <section aria-labelledby="songs">
            <h2 id="songs" className="mb-3 text-lg font-bold">
              Popular songs
            </h2>
            <ol className="grid gap-x-8 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-6 lg:grid-cols-3 lg:grid-rows-4">
              {songs.slice(0, 12).map((song) => (
                <li key={song.id} className="min-w-0">
                  <MusicRow item={song} />
                </li>
              ))}
            </ol>
          </section>
        )}

        {reviews.length > 0 && (
          <section id="reviews" aria-labelledby="reviews-title">
            <h2 id="reviews-title" className="mb-3 text-lg font-bold">
              Recent reviews
            </h2>
            <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
              {reviews.map((r) => (
                <ReviewCard key={r.id} entry={r} />
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
      <BottomBar username={null} />
    </div>
  );
}
