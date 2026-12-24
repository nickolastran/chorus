"use client";

import { useRef, useState } from "react";
import { STAR } from "@/lib/star";
import { cn } from "@/lib/utils";

/** One star, empty, half or full. The fill is the same shape clipped. */
function Star({ fill, className }: { fill: number; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={className}>
      <path
        d={STAR}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      {fill > 0 && (
        <svg width={20 * fill} height="20">
          <path
            d={STAR}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
        </svg>
      )}
    </svg>
  );
}

const fillOf = (value: number, star: number) =>
  Math.min(1, Math.max(0, value - star));

/** Read-only stars. */
export function StarRating({
  rating,
  size = 16,
  className,
}: {
  rating: number | null | undefined;
  size?: number;
  className?: string;
}) {
  if (rating == null) return null;
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className={cn("inline-flex gap-px align-middle", className)}
      style={{ height: size }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          fill={fillOf(Number(rating), i)}
          className="h-full w-auto"
        />
      ))}
    </span>
  );
}

const clamp = (n: number) => Math.min(5, Math.max(0.5, n));

/** The one control for rating: tap, drag or arrow keys, in half steps.
 *
 *  It fills its container and gives each star a fifth of the width, so under a
 *  <ChorusLine labels={false}> every half star sits below its own column.
 *  `onScrub` reports the value under the pointer before it is committed. */
export function RatingInput({
  value,
  onChange,
  onScrub,
  label = "Your rating",
  children,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  onScrub?: (value: number | null) => void;
  label?: string;
  /** Sits where "Clear rating" goes while there is nothing to clear. */
  children?: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<number | null>(null);
  const shown = draft ?? value;

  const scrub = (next: number | null) => {
    setDraft(next);
    onScrub?.(next);
  };
  const at = (clientX: number) => {
    const box = track.current!.getBoundingClientRect();
    return clamp(Math.ceil(((clientX - box.left) / box.width) * 10) / 2);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const from = value ?? 0;
    const to: Record<string, number | null> = {
      ArrowRight: clamp(from + 0.5),
      ArrowUp: clamp(from + 0.5),
      ArrowLeft: from <= 0.5 ? null : from - 0.5,
      ArrowDown: from <= 0.5 ? null : from - 0.5,
      PageUp: clamp(from + 1),
      PageDown: from <= 1 ? null : from - 1,
      Home: 0.5,
      End: 5,
      Delete: null,
      Backspace: null,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    onChange(to[e.key]);
  };

  return (
    <div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={value ?? 0}
        aria-valuetext={value == null ? "Not rated" : `${value} out of 5`}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          scrub(at(e.clientX));
        }}
        onPointerMove={(e) => {
          // A mouse previews on hover; a finger only while it is down.
          if (
            e.pointerType === "mouse" ||
            e.currentTarget.hasPointerCapture(e.pointerId)
          ) {
            scrub(at(e.clientX));
          }
        }}
        onPointerUp={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          onChange(at(e.clientX));
          scrub(null);
        }}
        onPointerLeave={() => scrub(null)}
        onPointerCancel={() => scrub(null)}
        // Vertical swipes still scroll the page from here.
        className="grid h-16 min-w-55 cursor-pointer touch-pan-y grid-cols-5 items-center select-none sm:h-20"
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <Star
            key={i}
            fill={fillOf(shown ?? 0, i)}
            className={cn(
              "pointer-events-none mx-auto h-11 w-11 transition-transform duration-150 sm:h-14 sm:w-14",
              draft != null && Math.ceil(draft) === i + 1 && "scale-115",
            )}
          />
        ))}
      </div>

      <div className="flex min-h-11 items-center justify-between gap-4 px-4 sm:px-6">
        <p aria-hidden className="text-lg font-bold">
          {shown == null ? "Tap or drag to rate" : `${shown} out of 5`}
        </p>
        {value != null ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="min-h-11 underline underline-offset-4"
          >
            Clear rating
          </button>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
