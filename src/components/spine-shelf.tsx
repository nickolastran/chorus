"use client";

import Link from "next/link";
import { memo, useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";
import { formatDay } from "@/lib/dates";
import { shift } from "@/lib/motion";
import { useFirstView } from "@/lib/use-first-view";
import { EntryDetail } from "@/types";

/** Room for a cover beside the record it belongs to. */
const GAP = 184;

/** Thicker for longer albums. Never under 44px, so a thumb can hit one. */
const thickness = (tracks = 10) => Math.min(80, Math.max(44, 32 + tracks * 2));

/** One month of the diary: its name, its records standing up, and the shelf.
 *  Short months share a row where there is room, as they would on a wall. Pulling a record out moves the ones
 *  after it aside and uncovers its sleeve. The sleeve itself never moves: it
 *  is already in place, and the spines slide off it.
 *
 *  Every spine is a link to its album. A mouse or the Tab key pulls it out
 *  first; on a touch screen the first tap does, and the second one opens it. */
export function SpineShelf({
  id,
  label,
  entries,
  tracks,
}: {
  id: string;
  label: string;
  entries: EntryDetail[];
  tracks: Record<string, number>;
}) {
  const [out, setOut] = useState<string | null>(null);
  const at = entries.findIndex((e) => e.id === out);
  const pull = useCallback((id: string) => setOut(id), []);
  const month = useRef<HTMLElement>(null);
  useFirstView(month);

  const widths = entries.map((e) => thickness(tracks[e.album_id]));
  const needed = widths.reduce((sum, w) => sum + w + 2, GAP);

  return (
    <section
      ref={month}
      aria-labelledby={id}
      className="max-w-full min-w-0 grow"
      style={{ flexBasis: Math.max(320, needed) }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={id} className="type-heading">
          {label}
        </h2>
        <p className="shrink-0 text-quiet">
          {entries.length === 1 ? "1 album" : `${entries.length} albums`}
        </p>
      </div>
      <ul
        onPointerLeave={(e) => e.pointerType === "mouse" && setOut(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOut(null);
        }}
        className="hide-scrollbar -mx-4 flex gap-0.5 overflow-x-auto overflow-y-hidden pt-4 pl-4 sm:mx-0 sm:pl-0"
        style={{ paddingRight: GAP }}
      >
        {entries.map((entry, i) => (
          <Spine
            key={entry.id}
            entry={entry}
            place={i}
            width={widths[i]}
            pulled={i === at}
            aside={at >= 0 && i > at}
            onPull={pull}
          />
        ))}
      </ul>
      <div className="border-t-[3px] border-ink" />
    </section>
  );
}

const Spine = memo(function Spine({
  entry,
  place,
  width,
  pulled,
  aside,
  onPull,
}: {
  entry: EntryDetail;
  /** Where it stands in the row, so they are shelved one after another. */
  place: number;
  width: number;
  pulled: boolean;
  aside: boolean;
  onPull: (id: string) => void;
}) {
  const item = useRef<HTMLLIElement>(null);
  // Set by a tap on a spine that was still in the row.
  const firstTap = useRef(false);

  const reveal = () => {
    onPull(entry.id);
    // Bring the cover on screen. Not for a mouse: the row would slide away
    // from under it.
    requestAnimationFrame(() =>
      item.current?.lastElementChild?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      }),
    );
  };

  return (
    // The li keeps its place in the row while its spine moves, so it must not
    // catch the pointer over a neighbour's cover.
    <li
      ref={item}
      className="pointer-events-none relative h-64 shrink-0"
      style={{ width }}
    >
      <motion.div
        initial={false}
        animate={{ x: aside ? GAP : 0, y: pulled ? -12 : 0 }}
        transition={shift}
        className="pointer-events-auto relative z-10 h-full"
      >
        <Link
          href={`/albums/${entry.album_id}`}
          prefetch={false}
          aria-label={[
            `${entry.album_name} by ${entry.artist_name}`,
            entry.rating != null && `${entry.rating} out of 5`,
            formatDay(entry.listened_on),
          ]
            .filter(Boolean)
            .join(", ")}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") onPull(entry.id);
          }}
          onPointerDown={(e) => {
            firstTap.current = e.pointerType !== "mouse" && !pulled;
          }}
          onFocus={() => !firstTap.current && reveal()}
          onClick={(e) => {
            if (!firstTap.current) return;
            firstTap.current = false;
            e.preventDefault();
            reveal();
          }}
          style={{ "--i": Math.min(place, 12) } as React.CSSProperties}
          className={`shelved flex h-full w-full items-center justify-between gap-3 rounded-[2px] border px-2 py-3 font-stretch-condensed [writing-mode:vertical-rl] focus-visible:-outline-offset-4 ${
            pulled
              ? "yellow-field border-ink"
              : entry.body
                ? "border-ink bg-ink text-ground"
                : "border-ink/40 bg-surface"
          }`}
        >
          <span className="min-h-0 truncate font-bold">{entry.album_name}</span>
          <span className="max-h-[45%] shrink-0 truncate text-sm">
            {entry.artist_name}
          </span>
        </Link>
      </motion.div>

      {pulled && (
        <div
          className="pointer-events-auto absolute bottom-0 left-full z-0 pl-3"
          style={{ width: GAP }}
        >
          <Artwork
            src={entry.image_url}
            title={entry.album_name}
            sizes="160px"
            className="w-40"
          />
          <p className="mt-2 flex h-5 items-center">
            {entry.rating == null ? (
              "Not rated"
            ) : (
              <StarRating rating={entry.rating} size={18} />
            )}
          </p>
          <p className="text-sm text-quiet">{formatDay(entry.listened_on)}</p>
          <p className="flex h-11 items-center">
            {entry.body && (
              <Link
                href={`/reviews/${entry.id}`}
                className="flex h-11 items-center font-semibold underline underline-offset-4"
              >
                Read the review
              </Link>
            )}
          </p>
        </div>
      )}
    </li>
  );
});
