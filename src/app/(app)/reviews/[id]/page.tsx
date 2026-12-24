import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Artwork } from "@/components/artwork";
import { Avatar } from "@/components/avatar";
import { ChorusLine } from "@/components/chorus-line";
import { CommentSection } from "@/components/comment-section";
import { LikeButton } from "@/components/like-button";
import { ShareButton } from "@/components/share-button";
import { StarRating } from "@/components/star-rating";
import { countRatings, describe } from "@/lib/chorus";
import { formatDay } from "@/lib/dates";
import {
  getAlbumEntries,
  getComments,
  getEntryDetail,
  getLikedIds,
} from "@/lib/queries";
import { getSession } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

/** This page is the shareable link, so it carries real Open Graph metadata
 *  and stays readable when signed out. The picture is opengraph-image.tsx. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await getEntryDetail((await params).id);
  if (!entry) return { title: "Review · Chorus" };

  const who = entry.display_name || entry.username;
  const title = `${who} on ${entry.album_name} · Chorus`;
  const description =
    entry.body?.slice(0, 200) ??
    `${who} rated ${entry.album_name} by ${entry.artist_name}.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ReviewPage({ params }: Props) {
  const { id } = await params;
  const entry = await getEntryDetail(id);
  if (!entry) notFound();

  const { userId } = await getSession();
  const [comments, liked, everyone] = await Promise.all([
    getComments(id),
    getLikedIds(userId, [id]),
    getAlbumEntries(entry.album_id),
  ]);
  const who = entry.display_name || entry.username;
  const others = countRatings(
    everyone.filter((e) => e.id !== entry.id).map((e) => e.rating),
  );

  return (
    <article className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
      <header className="lg:col-span-4">
        <Link
          href={`/albums/${entry.album_id}`}
          className="group grid grid-cols-[6rem_minmax(0,1fr)] items-end gap-4 sm:grid-cols-[9rem_minmax(0,1fr)] lg:block"
        >
          <Artwork
            src={entry.image_url}
            title={entry.album_name}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 144px, 96px"
            priority
          />
          <div className="lg:mt-5">
            <h1 className="type-title text-[clamp(1.5rem,2.6vw,2.25rem)] underline-offset-4 group-hover:underline">
              {entry.album_name}
            </h1>
            <span className="mt-2 block text-lg leading-snug">
              {entry.artist_name}
            </span>
          </div>
        </Link>
        <ChorusLine counts={others} mine={entry.rating} className="mt-8" />
        <p className="mt-2 text-quiet">
          {entry.rating != null && `The yellow line is ${who}. `}
          {describe(countRatings(everyone.map((e) => e.rating)))}.
        </p>
      </header>

      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b-[3px] border-ink pb-4">
          <Link
            href={`/u/${entry.username}`}
            className="flex min-h-11 items-center gap-3 text-lg font-bold underline-offset-4 hover:underline"
          >
            <Avatar url={entry.avatar_url} name={entry.username} size={40} />
            {who}
          </Link>
          <StarRating rating={entry.rating} size={24} />
          <time dateTime={entry.listened_on} className="text-quiet sm:ml-auto">
            Listened on {formatDay(entry.listened_on)}
          </time>
        </div>

        {entry.body ? (
          <p className="mt-7 max-w-[62ch] font-voice text-[1.1875rem] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
            {entry.body}
          </p>
        ) : (
          <p className="mt-7 text-lg">
            {who} {entry.rating == null ? "logged" : "rated"} this album without
            writing about it.
          </p>
        )}

        <div className="mt-7 mb-12 flex flex-wrap items-center gap-x-8">
          <LikeButton
            entryId={entry.id}
            count={Number(entry.like_count)}
            liked={liked.has(entry.id)}
            signedIn={Boolean(userId)}
          />
          <ShareButton />
          {userId === entry.user_id && (
            <Link
              href={`/albums/${entry.album_id}`}
              className="flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              Edit on the album page
            </Link>
          )}
        </div>

        <CommentSection
          entryId={entry.id}
          comments={comments}
          currentUserId={userId}
        />
      </div>
    </article>
  );
}
