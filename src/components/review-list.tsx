"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { LikeButton } from "@/components/like-button";
import { StarRating } from "@/components/star-rating";
import { formatDay } from "@/lib/dates";
import { enter, exit, shift } from "@/lib/motion";
import { EntryDetail } from "@/types";

/** About as much as fits before a review stops being one of several. */
const LONG = 700;

/** Reviews of one album. A new one arrives in its place and the others move
 *  aside for it. */
export function ReviewList({
  entries,
  likedIds,
  signedIn,
}: {
  entries: EntryDetail[];
  likedIds: string[];
  signedIn: boolean;
}) {
  return (
    <>
      <h2 id="reviews" className="type-heading">
        {entries.length === 1
          ? "1 review"
          : `${entries.length || "No"} reviews`}
      </h2>
      {entries.length === 0 && (
        <p className="mt-3 text-quiet">
          Rate the album above, then write the first one.
        </p>
      )}
      <ul className="mt-6">
        <AnimatePresence initial={false} mode="popLayout">
          {entries.map((e) => (
            <motion.li
              key={e.id}
              layout="position"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0, transition: enter }}
              exit={{ opacity: 0, transition: exit }}
              transition={{ layout: shift }}
              className="border-t border-ink/20 py-6"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Link
                  href={`/u/${e.username}`}
                  className="flex min-h-11 items-center gap-3 font-bold hover:underline"
                >
                  <Avatar url={e.avatar_url} name={e.username} size={32} />
                  {e.display_name || e.username}
                </Link>
                <StarRating rating={e.rating} size={18} />
                <time
                  dateTime={e.listened_on}
                  className="text-sm text-quiet sm:ml-auto"
                >
                  {formatDay(e.listened_on)}
                </time>
              </div>

              <p
                className={`mt-2 max-w-[62ch] font-voice text-voice whitespace-pre-wrap ${
                  e.body!.length > LONG ? "line-clamp-6" : ""
                }`}
              >
                {e.body}
              </p>

              <div className="mt-2 -mb-2 flex flex-wrap items-center gap-x-6">
                <LikeButton
                  entryId={e.id}
                  count={Number(e.like_count)}
                  liked={likedIds.includes(e.id)}
                  signedIn={signedIn}
                />
                <Link
                  href={`/reviews/${e.id}`}
                  className="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden />
                  {Number(e.comment_count) === 1
                    ? "1 comment"
                    : `${Number(e.comment_count)} comments`}
                </Link>
                {e.body!.length > LONG && (
                  <Link
                    href={`/reviews/${e.id}`}
                    className="flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    Read the full review
                  </Link>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
