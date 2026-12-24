"use client";

import Link from "next/link";
import { GENRES, type Genre } from "@/lib/genres";
import { useOptimisticLink } from "@/lib/use-optimistic-link";
import { cn } from "@/lib/utils";

const LABELS: Record<Genre, string> = {
  all: "All",
  pop: "Pop",
  "hip hop": "Hip-Hop",
  rock: "Rock",
  "r&b": "R&B",
  indie: "Indie",
  country: "Country",
  electronic: "Electronic",
  latin: "Latin",
  metal: "Metal",
  jazz: "Jazz",
};

const hrefOf = (genre: Genre) =>
  genre === "all"
    ? "/dashboard"
    : `/dashboard?genre=${encodeURIComponent(genre)}`;

/** Plain links, not state: the genre lives in the URL so a view is linkable
 *  and the server renders it directly. The chosen name widens along the
 *  typeface's own width axis while the others narrow. */
export function GenreSelector({ active }: { active: Genre }) {
  const [shown, go] = useOptimisticLink(hrefOf(active));
  return (
    <nav
      aria-label="Genres"
      className="hide-scrollbar -mx-4 flex gap-6 overflow-x-auto border-b border-ink/20 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
    >
      {GENRES.map((genre) => {
        const href = hrefOf(genre);
        const current = href === shown;
        return (
          <Link
            key={genre}
            href={href}
            onNavigate={(e) => go(e, href)}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-h-11 shrink-0 items-center border-b-[3px] text-lg transition-[font-stretch,font-weight] duration-200 ease-out",
              current
                ? "border-ink font-bold font-stretch-expanded"
                : "border-transparent text-quiet font-stretch-semi-condensed hover:text-ink",
            )}
          >
            {LABELS[genre]}
          </Link>
        );
      })}
    </nav>
  );
}
