"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChorusLine } from "@/components/chorus-line";
import { ReviewList } from "@/components/review-list";
import { RollingNumber } from "@/components/rolling-number";
import { RatingInput } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteEntry, saveEntry } from "@/lib/actions";
import { type Counts, stepOf, summarise } from "@/lib/chorus";
import { formatDay, today } from "@/lib/dates";
import { useDraft } from "@/lib/draft";
import { UNDO_WINDOW, useDelayed } from "@/lib/use-delayed";
import { enter, exit } from "@/lib/motion";
import { EntryDetail } from "@/types";

/** What gets denormalised onto the entry, so feeds never re-hit Spotify. */
export interface AlbumFacts {
  album_id: string;
  album_name: string;
  artist_name: string;
  artist_id: string;
  image_url: string;
  release_date: string;
}

const SAVE_DELAY = 300;

/** The working half of an album page: the chorus line, your rating, and the
 *  reviews. They share one component because each answers the others: rating
 *  moves the average, saving adds to the list, removing takes away from both. */
export function AlbumView({
  album,
  others,
  mine: entry,
  reviews,
  likedIds,
  signedIn,
  header,
  tracklist,
}: {
  album: AlbumFacts;
  /** Everyone's ratings except the viewer's. */
  others: Counts;
  mine: EntryDetail | null;
  reviews: EntryDetail[];
  likedIds: string[];
  signedIn: boolean;
  header: React.ReactNode;
  tracklist: React.ReactNode;
}) {
  const [draft, setDraft] = useDraft(album.album_id);
  // undefined until they touch it, so the server's answer shows through.
  const [local, setLocal] = useState<number | null | undefined>(undefined);
  const [held, setHeld] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [, startRating] = useTransition();

  const saved = removed ? null : entry;
  const rating =
    local !== undefined
      ? local
      : // A drafted rating was made before logging in, so it is the newer one.
        (draft?.rating ?? (saved?.rating ? Number(saved.rating) : null));
  const body = draft?.body ?? saved?.body ?? "";
  const listened = draft?.listened_on ?? saved?.listened_on;

  const everyone = others.map(
    (n, i) => n + (rating != null && stepOf(rating) === i ? 1 : 0),
  );
  const { average, total, mode } = summarise(everyone);

  const send = (values: {
    rating: number | null;
    body: string;
    listened_on: string;
  }) => {
    const form = new FormData();
    Object.entries(album).forEach(([k, v]) => form.set(k, v));
    form.set("rating", values.rating == null ? "" : String(values.rating));
    form.set("body", values.body);
    form.set("listened_on", values.listened_on);
    return saveEntry(form).catch(() => ({
      error: "Chorus couldn't be reached.",
    }));
  };

  // -------------------------------------------------------------- the rating

  // A rating saves itself. Arrow keys pass through values on the way to the
  // one you want, so it waits for a short pause and sends only the last.
  const waiting = useDelayed();

  const rate = (next: number | null) => {
    setError(null);
    setNotice(null);
    setLocal(next);
    if (next != null) setWriting(true);
    if (!signedIn) return setDraft({ ...draft, rating: next });
    // This one saves itself, so an older drafted rating must not outlive it.
    if (draft?.rating != null) setDraft({ ...draft, rating: undefined });

    waiting.start(() => {
      // Nothing logged and nothing rated: there is no entry to write.
      if (next == null && !saved) return;
      startRating(async () => {
        const res = await send({
          rating: next,
          // Only what is already published. A half-written draft stays private.
          body: saved?.body ?? "",
          listened_on: saved?.listened_on ?? listened ?? today(),
        });
        if ("error" in res) {
          setLocal(undefined);
          setError("Your rating didn't save, so we put it back. Try again.");
        }
      });
    }, SAVE_DELAY);
  };

  // --------------------------------------------------------------- the review

  const save = () => {
    waiting.cancel();
    setError(null);
    startSaving(async () => {
      const res = await send({
        rating,
        body,
        listened_on: listened ?? today(),
      });
      if ("error" in res) return setError(`That didn't save. ${res.error}`);
      setDraft(null);
      setWriting(false);
      setNotice(body.trim() ? "Review saved" : "Saved to diary");
    });
  };

  // ----------------------------------------------------------------- removing

  // Deleting an entry also deletes its likes and comments, which saving it
  // again could not bring back. So "Undo" works by not deleting yet: the entry
  // is hidden now and deleted once the window closes or they leave the page.
  // Closing the tab inside the window keeps the entry, which is the safe way
  // round to be wrong.
  const removing = useDelayed();

  const remove = () => {
    if (!entry) return;
    setRemoved(true);
    setLocal(undefined);
    setWriting(false);
    setNotice(null);
    removing.start(() => {
      startSaving(async () => {
        const res = await deleteEntry(entry.id, album.album_id).catch(() => ({
          error: "offline",
        }));
        setRemoved(false);
        if ("error" in res)
          setError("That didn't delete, so it's still in your diary.");
        else setDraft(null);
      });
    }, UNDO_WINDOW);
  };

  const undo = () => {
    removing.cancel();
    setRemoved(false);
  };

  // ------------------------------------------------------------------- render

  const next = encodeURIComponent(`/albums/${album.album_id}`);
  // A draft brought back from before logging in opens where they left it.
  const open = signedIn && !removed && (writing || Boolean(draft));

  let panel: { key: string; content: React.ReactNode } | null = null;
  if (removed) {
    panel = {
      key: "removed",
      content: (
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <p role="status">Removed from your diary.</p>
          <Button variant="quiet" onClick={undo}>
            Undo
          </Button>
        </div>
      ),
    };
  } else if (!signedIn && rating != null) {
    panel = {
      key: "join",
      content: (
        <div className="space-y-4">
          <p>
            Your line is in. Create an account to keep it and write a review.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Button asChild>
              <Link href={`/signup?next=${next}`}>Create an account</Link>
            </Button>
            <Button asChild variant="quiet">
              <Link href={`/login?next=${next}`}>Log in</Link>
            </Button>
          </div>
        </div>
      ),
    };
  } else if (open) {
    panel = {
      key: "write",
      content: (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="body" className="mb-2 block font-semibold">
              Review
            </label>
            <Textarea
              id="body"
              maxLength={5000}
              value={body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="What did you hear?"
              aria-describedby={error ? "entry-error" : undefined}
            />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <label htmlFor="listened_on" className="mb-2 block font-semibold">
                Listened on
              </label>
              <Input
                id="listened_on"
                type="date"
                required
                value={listened ?? today()}
                onChange={(e) =>
                  setDraft({ ...draft, listened_on: e.target.value })
                }
                className="w-44"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="quiet"
                onClick={() => {
                  setDraft(null);
                  setWriting(false);
                }}
              >
                {draft?.body ? "Discard" : "Close"}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving"
                  : body.trim()
                    ? "Save review"
                    : "Save to diary"}
              </Button>
            </div>
          </div>
        </form>
      ),
    };
  } else if (saved) {
    panel = {
      key: "saved",
      content: (
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <p role="status" className={notice ? "font-bold" : undefined}>
            {notice ?? `In your diary for ${formatDay(saved.listened_on)}`}
          </p>
          <div className="-mx-2 flex flex-wrap gap-x-2">
            <Button variant="quiet" onClick={() => setWriting(true)}>
              {saved.body ? "Edit review" : "Write a review"}
            </Button>
            <Button variant="quiet" onClick={remove}>
              Remove
            </Button>
          </div>
        </div>
      ),
    };
  }

  return (
    <>
      <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-6 sm:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-12 lg:gap-x-10">
        {header}

        <section
          aria-labelledby="ratings"
          className="col-span-full lg:col-span-8 lg:col-start-5"
        >
          <h2 id="ratings" className="sr-only">
            Ratings
          </h2>
          <div className="mb-8 flex items-baseline gap-3">
            {average == null ? (
              <p className="text-lg text-balance">
                No ratings yet. Yours would be the first line.
              </p>
            ) : (
              <>
                <p className="text-2xl font-extrabold font-stretch-expanded">
                  <RollingNumber value={average} text={average.toFixed(1)} />
                </p>
                <p className="text-balance text-quiet">
                  {total === 1
                    ? "from one rating"
                    : `average from ${total} ratings`}
                  {mode != null && `, most gave ${mode}`}
                </p>
              </>
            )}
          </div>

          <ChorusLine
            counts={others}
            mine={rating}
            held={held}
            labels={false}
          />
          <div className="yellow-field pb-4">
            <RatingInput
              value={rating}
              onChange={rate}
              onScrub={setHeld}
              label="Rate this album"
            >
              {signedIn && !saved && !open && !removed && (
                <button
                  type="button"
                  onClick={() => setWriting(true)}
                  className="min-h-11 underline underline-offset-4"
                >
                  Log without rating
                </button>
              )}
            </RatingInput>
            <div className="px-4 sm:px-6">
              {error && (
                <p
                  id="entry-error"
                  role="alert"
                  className="mt-2 border-l-4 border-ink pl-3 font-bold"
                >
                  {error}
                </p>
              )}
              <AnimatePresence mode="popLayout" initial={false}>
                {panel && (
                  <motion.div
                    key={panel.key}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0, transition: enter }}
                    exit={{ opacity: 0, transition: exit }}
                    className="pt-3"
                  >
                    {panel.content}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-12">
        <section aria-labelledby="tracks" className="lg:col-span-4">
          {tracklist}
        </section>
        <section aria-labelledby="reviews" className="lg:col-span-8">
          <ReviewList
            entries={
              removed ? reviews.filter((r) => r.id !== entry?.id) : reviews
            }
            likedIds={likedIds}
            signedIn={signedIn}
          />
        </section>
      </div>
    </>
  );
}
