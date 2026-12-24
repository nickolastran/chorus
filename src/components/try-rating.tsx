"use client";

import Link from "next/link";
import { useState } from "react";
import { ChorusLine } from "@/components/chorus-line";
import { RatingInput } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { type Counts, stepOf, summarise } from "@/lib/chorus";
import { useDraft } from "@/lib/draft";

/** Rating on the landing page. It is kept as a draft of the album's own page,
 *  so it is waiting there once they have an account. */
export function TryRating({
  albumId,
  title,
  counts,
}: {
  albumId: string;
  title: string;
  counts: Counts;
}) {
  const [draft, setDraft] = useDraft(albumId);
  const [held, setHeld] = useState<number | null>(null);
  const rating = draft?.rating ?? null;
  const { total, average } = summarise(
    counts.map((n, i) => n + (rating != null && stepOf(rating) === i ? 1 : 0)),
  );

  return (
    <div>
      <p className="mb-5">
        {average == null
          ? "No ratings yet. Yours would be the first line."
          : total === 1
            ? "One rating so far"
            : `Average ${average.toFixed(1)} from ${total} ratings`}
      </p>
      <ChorusLine counts={counts} mine={rating} held={held} labels={false} />
      <div className="-mx-4 sm:-mx-6 [&>div>div:first-child]:mx-4 sm:[&>div>div:first-child]:mx-6">
        <RatingInput
          value={rating}
          onChange={(next) =>
            setDraft(next == null ? null : { ...draft, rating: next })
          }
          onScrub={setHeld}
          label={`Rate ${title}`}
        />
      </div>
      {/* Always takes its space, so rating doesn't push the page down. */}
      <div
        role="status"
        className="flex min-h-12 flex-wrap items-center gap-x-4"
      >
        {rating != null && (
          <>
            <Button asChild>
              <Link
                href={`/signup?next=${encodeURIComponent(`/albums/${albumId}`)}`}
              >
                Create an account to keep it
              </Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
