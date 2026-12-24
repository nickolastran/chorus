"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { RollingNumber } from "@/components/rolling-number";
import { toggleLike } from "@/lib/actions";
import { cn } from "@/lib/utils";

export function LikeButton({
  entryId,
  count,
  liked,
  signedIn,
}: {
  entryId: string;
  count: number;
  liked: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  // Flip locally first, and put it back if the server says no.
  const [state, setState] = useState({ liked, count });
  // Counts the likes given here, so each one plays and page load does not.
  const [cheers, setCheers] = useState(0);

  const onClick = () => {
    if (pending) return;
    if (!signedIn) return router.push("/login");
    const before = state;
    const after = {
      liked: !before.liked,
      count: before.count + (before.liked ? -1 : 1),
    };
    setFailed(false);
    setState(after);
    if (after.liked) setCheers(cheers + 1);
    startTransition(async () => {
      const res = await toggleLike(entryId).catch(() => null);
      // `liked` can disagree if they changed it in another tab.
      if (res?.liked === after.liked) return;
      setState(before);
      setFailed(!res || "error" in res);
    });
  };

  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={onClick}
        aria-disabled={pending}
        aria-pressed={state.liked}
        aria-label={`Like, ${state.count} so far`}
        className={cn(
          "inline-flex min-h-11 min-w-11 items-center gap-2 transition-transform duration-150 active:translate-y-0.5",
          state.liked ? "text-red" : "text-quiet hover:text-ink",
        )}
      >
        <span key={cheers} className="relative">
          <Heart
            className={cn("h-5 w-5", cheers > 0 && state.liked && "pop")}
            aria-hidden
            fill={state.liked ? "currentColor" : "none"}
          />
          {cheers > 0 && state.liked && <Burst />}
        </span>
        <RollingNumber value={state.count} />
      </button>
      {failed && (
        <span role="alert" className="text-sm text-red">
          That didn&apos;t save. Try again.
        </span>
      )}
    </span>
  );
}

/** Eight short lines flying off, drawn like the ones a rating leaves. */
const Burst = () => (
  <svg
    viewBox="-20 -20 40 40"
    aria-hidden
    className="pointer-events-none absolute -inset-2.5 overflow-visible"
  >
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <g key={i} transform={`rotate(${i * 45})`}>
        <path
          d="M0 -13v-6"
          stroke="currentColor"
          strokeWidth={2}
          className="spark"
        />
      </g>
    ))}
  </svg>
);
