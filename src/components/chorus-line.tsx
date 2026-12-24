"use client";

import { motion } from "framer-motion";
import { type Counts, describe, stepOf } from "@/lib/chorus";
import { drop, follow } from "@/lib/motion";
import { cn } from "@/lib/utils";

const COLUMN = 60;
const WIDTH = COLUMN * 10;
const HEIGHT = 100;

/** Lines one rank can hold before they stop being separate lines on a phone. */
const RANK = 17;

/** How a column of `count` lines stands, given the fullest column. Up to 17
 *  share one rank at full height, closing up as they multiply. Past that a
 *  column forms ranks, one above another, split evenly so its sides stay
 *  straight. Every line stays one you could count, and a crowd has a shape. */
function formation(count: number, tallest: number) {
  const perRank = Math.max(RANK, Math.ceil(tallest / 12));
  const ranks = Math.ceil(count / perRank);
  const wide = Math.ceil(count / ranks);
  return {
    ranks,
    wide,
    pitch: Math.min(7, 50 / (wide - 1 || 1)),
    height: HEIGHT / Math.ceil(tallest / perRank),
  };
}

/** One path holding a line for every rating in this column. */
function columnPath(count: number, tallest: number, index: number) {
  const { ranks, wide, pitch, height } = formation(count, tallest);
  const left = (index + 0.5) * COLUMN - ((wide - 1) * pitch) / 2;
  let d = "";
  for (let i = 0; i < count; i++) {
    // Dealt out one per rank in turn, so ranks never differ by more than one.
    const x = left + Math.floor(i / ranks) * pitch;
    const foot = HEIGHT - (i % ranks) * height;
    d += `M${x.toFixed(2)} ${foot.toFixed(1)}v${(-height + (tallest > RANK ? 2 : 0)).toFixed(1)}`;
  }
  return { d, width: Math.min(2.4, pitch * 0.5) };
}

/** Everyone's rating of an album, one thin line each, in ten columns from half
 *  a star to five. The viewer's own line is yellow and stands in front.
 *
 *  `counts` leaves the viewer out; `mine` is their rating. While `held` is set
 *  their line hangs above that column, and it drops when `held` clears. */
export function ChorusLine({
  counts,
  mine = null,
  held = null,
  labels = true,
  className,
}: {
  counts: Counts;
  mine?: number | null;
  held?: number | null;
  /** Off when a rating input sits underneath and is the axis itself. */
  labels?: boolean;
  className?: string;
}) {
  const everyone = counts.map(
    (n, i) => n + (mine != null && stepOf(mine) === i ? 1 : 0),
  );
  const tallest = Math.max(1, ...counts);
  const at = held ?? mine;
  const step = at == null ? null : stepOf(at);
  const active = held == null ? null : stepOf(held);
  // Alone in the middle of an empty column, or just right of the lines there.
  const crowd =
    step == null || !counts[step] ? null : formation(counts[step], tallest);
  const beside = crowd
    ? Math.min(28, ((crowd.wide - 1) * crowd.pitch) / 2 + 7)
    : 0;

  return (
    <figure className={className}>
      <div
        role="img"
        aria-label={describe(everyone)}
        className="relative h-24 overflow-x-clip sm:h-32 lg:h-40"
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          {counts.map((count, i) => {
            if (!count) return null;
            const { d, width } = columnPath(count, tallest, i);
            const near = active == null ? null : Math.abs(active - i);
            return (
              <g
                key={i}
                className="chorus-column"
                style={{ "--column": i } as React.CSSProperties}
              >
                <path
                  d={d}
                  strokeWidth={width}
                  className={cn(
                    "stroke-ink transition-[transform,opacity] duration-150",
                    near != null && near > 0 && "opacity-40",
                  )}
                  style={{
                    transformOrigin: `0 ${HEIGHT}px`,
                    transform:
                      near === 0
                        ? "scaleY(1.08)"
                        : near === 1
                          ? "scaleY(1.03)"
                          : undefined,
                  }}
                />
              </g>
            );
          })}
        </svg>

        {step != null && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            initial={{
              x: `${((step + 0.5) * COLUMN + beside) / (WIDTH / 100)}%`,
              y: "-45%",
              opacity: 0,
            }}
            animate={{
              x: `${((step + 0.5) * COLUMN + beside) / (WIDTH / 100)}%`,
              y: held == null ? "0%" : "-14%",
              opacity: 1,
            }}
            transition={{
              x: follow,
              y: held == null ? drop : follow,
              opacity: { duration: 0.1 },
            }}
          >
            <span className="absolute bottom-0 left-0 h-full w-2 -translate-x-1/2 border-[1.5px] border-ink bg-yellow" />
          </motion.div>
        )}
      </div>

      <div aria-hidden className="border-t-[3px] border-ink" />
      {labels && (
        <div aria-hidden className="grid grid-cols-5 pt-2 text-sm text-quiet">
          {[1, 2, 3, 4, 5].map((n) => (
            // Right half of each fifth, which is where the whole stars stand.
            <span key={n} className="w-1/2 justify-self-end text-center">
              {n}
            </span>
          ))}
        </div>
      )}
    </figure>
  );
}
