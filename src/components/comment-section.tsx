"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addComment, deleteComment } from "@/lib/actions";
import { timeAgo } from "@/lib/dates";
import { useDraft } from "@/lib/draft";
import { enter, exit, shift } from "@/lib/motion";
import { UNDO_WINDOW, useDelayed } from "@/lib/use-delayed";
import { Comment } from "@/types";

export function CommentSection({
  entryId,
  comments,
  currentUserId,
}: {
  entryId: string;
  comments: Comment[];
  currentUserId: string | null;
}) {
  const [draft, setDraft] = useDraft(`comment-${entryId}`);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);
  const [pending, startTransition] = useTransition();
  // Hidden now, deleted once the chance to undo has passed.
  const [removed, setRemoved] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const removing = useDelayed();

  const body = draft?.body ?? "";
  const count = comments.length - (removed ? 1 : 0);

  const post = () => {
    setError(null);
    if (!body.trim()) return setError("Write something first.");
    const form = new FormData();
    form.set("body", body);
    startTransition(async () => {
      const res = await addComment(entryId, form).catch(() => ({
        error: "Chorus couldn't be reached.",
      }));
      if ("error" in res) return setError(`That didn't post. ${res.error}`);
      setDraft(null);
      setPosted(true);
    });
  };

  const remove = (id: string) => {
    // Only one can be waiting, so a second delete finishes the first.
    removing.flush();
    setFailed(null);
    setRemoved(id);
    removing.start(async () => {
      const res = await deleteComment(id, entryId).catch(() => ({
        error: "offline",
      }));
      setRemoved((now) => (now === id ? null : now));
      if ("error" in res) setFailed(id);
    }, UNDO_WINDOW);
  };

  const undo = () => {
    removing.cancel();
    setRemoved(null);
  };

  return (
    <section aria-labelledby="comments">
      <h2 id="comments" className="type-heading">
        {count === 1 ? "1 comment" : `${count || "No"} comments`}
      </h2>

      <ul className="mt-5">
        <AnimatePresence initial={false} mode="popLayout">
          {comments.map((c) => {
            const handle = c.profiles?.username ?? "unknown";
            return (
              <motion.li
                key={c.id}
                layout="position"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0, transition: enter }}
                exit={{ opacity: 0, transition: exit }}
                transition={{ layout: shift }}
                className="border-t border-ink/20 py-4"
              >
                {removed === c.id ? (
                  <div className="flex items-center justify-between gap-4">
                    <p role="status">Comment deleted</p>
                    <Button variant="quiet" onClick={undo}>
                      Undo
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-x-3">
                      <Link
                        href={`/u/${handle}`}
                        className="flex min-h-11 min-w-0 items-center gap-3 font-bold underline-offset-4 hover:underline"
                      >
                        <Avatar
                          url={c.profiles?.avatar_url}
                          name={handle}
                          size={32}
                        />
                        <span className="truncate">
                          {c.profiles?.display_name || handle}
                        </span>
                      </Link>
                      <time
                        dateTime={c.created_at}
                        suppressHydrationWarning
                        className="shrink-0 text-sm text-quiet"
                      >
                        {timeAgo(c.created_at)}
                      </time>
                      {currentUserId === c.user_id && (
                        <Button
                          variant="quiet"
                          onClick={() => remove(c.id)}
                          className="ml-auto text-quiet hover:text-ink"
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                    <p className="mt-1 max-w-[62ch] font-voice text-voice wrap-anywhere whitespace-pre-wrap">
                      {c.body}
                    </p>
                    {failed === c.id && (
                      <p role="alert" className="mt-2 text-red">
                        That didn&apos;t delete, so it&apos;s still here. Try
                        again.
                      </p>
                    )}
                  </>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <div className="border-t border-ink/20 pt-5">
        {currentUserId ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              post();
            }}
          >
            <label htmlFor="comment" className="mb-2 block font-semibold">
              Add a comment
            </label>
            <Textarea
              id="comment"
              maxLength={2000}
              value={body}
              onChange={(e) => {
                setPosted(false);
                setError(null);
                setDraft(e.target.value ? { body: e.target.value } : null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "comment-error" : undefined}
            />
            {error && (
              <p id="comment-error" role="alert" className="mt-2 text-red">
                {error}
              </p>
            )}
            <div className="mt-3 flex items-center gap-4">
              <Button type="submit" disabled={pending}>
                {pending ? "Posting" : "Post comment"}
              </Button>
              <p role="status" className="font-semibold">
                {posted && "Comment posted"}
              </p>
            </div>
          </form>
        ) : (
          <Button asChild variant="outline">
            <Link
              href={`/login?next=${encodeURIComponent(`/reviews/${entryId}`)}`}
            >
              Log in to comment
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}
