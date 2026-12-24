import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Artwork } from "@/components/artwork";
import { Avatar } from "@/components/avatar";
import { LikeButton } from "@/components/like-button";
import { StarRating } from "@/components/star-rating";
import { formatDay } from "@/lib/dates";
import { EntryDetail } from "@/types";

/** One entry in a feed. A written review is set large; a bare rating is one
 *  line, so the writing stands out. */
export function FeedEntry({
  entry,
  liked,
  signedIn,
}: {
  entry: EntryDetail;
  liked: boolean;
  signedIn: boolean;
}) {
  const who = entry.display_name || entry.username;
  const like = (
    <LikeButton
      entryId={entry.id}
      count={Number(entry.like_count)}
      liked={liked}
      signedIn={signedIn}
    />
  );
  const comments = Number(entry.comment_count);

  if (!entry.body) {
    return (
      <li className="flex min-h-13 items-center gap-1.5 border-t border-ink/20 font-stretch-semi-condensed">
        <Link
          href={`/u/${entry.username}`}
          title={who}
          className="block max-w-[35%] shrink-0 truncate leading-11 font-bold underline-offset-4 hover:underline"
        >
          {who}
        </Link>
        <span className="shrink-0 text-quiet">
          {entry.rating == null ? "logged" : "rated"}
        </span>
        <Link
          href={`/albums/${entry.album_id}`}
          title={`${entry.album_name} by ${entry.artist_name}`}
          className="block min-w-0 truncate leading-11 font-semibold underline-offset-4 hover:underline"
        >
          {entry.album_name}
        </Link>
        <StarRating rating={entry.rating} className="ml-1 shrink-0" />
        <Link
          href={`/reviews/${entry.id}`}
          className="ml-auto hidden min-h-11 shrink-0 items-center px-4 text-sm text-quiet underline-offset-4 hover:underline sm:flex"
        >
          <time dateTime={entry.listened_on}>
            {formatDay(entry.listened_on)}
          </time>
        </Link>
        <span className="ml-auto shrink-0 pl-2 sm:ml-0">{like}</span>
      </li>
    );
  }

  return (
    <li className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 border-t border-ink/20 py-7 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6">
      <Link
        href={`/albums/${entry.album_id}`}
        aria-hidden
        tabIndex={-1}
        className="self-start sm:row-span-2"
      >
        <Artwork
          src={entry.image_url}
          title={entry.album_name}
          sizes="(min-width: 640px) 128px, 72px"
        />
      </Link>
      <div className="self-center sm:self-start">
        <Link
          href={`/albums/${entry.album_id}`}
          className="block py-0.5 leading-snug font-bold underline-offset-4 wrap-anywhere hover:underline"
        >
          {entry.album_name}
        </Link>
        <p className="text-sm text-quiet sm:text-base">{entry.artist_name}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-quiet">
          <StarRating rating={entry.rating} size={18} className="text-ink" />
          <time dateTime={entry.listened_on}>
            {formatDay(entry.listened_on)}
          </time>
        </p>
      </div>
      <div className="col-span-full mt-3 sm:col-span-1 sm:col-start-2">
        <Link href={`/reviews/${entry.id}`} className="block">
          <p className="line-clamp-6 max-w-[58ch] font-voice text-[1.375rem] leading-[1.5] whitespace-pre-wrap">
            {entry.body}
          </p>
        </Link>
        <div className="mt-3 -mb-2 flex flex-wrap items-center gap-x-6">
          <Link
            href={`/u/${entry.username}`}
            className="flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
          >
            <Avatar url={entry.avatar_url} name={entry.username} size={28} />
            {who}
          </Link>
          {like}
          <Link
            href={`/reviews/${entry.id}#comments`}
            aria-label={comments === 1 ? "1 comment" : `${comments} comments`}
            className="flex min-h-11 min-w-11 items-center gap-2 text-quiet hover:text-ink"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
            {comments}
          </Link>
        </div>
      </div>
    </li>
  );
}
