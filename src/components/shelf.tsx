"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AlbumCard } from "@/components/album-card";
import { MusicItem } from "@/types";

/** A titled row of covers that scrolls sideways: by touch, by keyboard, or by
 *  the arrows, which move it one screenful. */
export function Shelf({
  title,
  items,
  href,
}: {
  title: string;
  items: MusicItem[];
  href: string;
}) {
  const row = useRef<HTMLUListElement>(null);
  const page = (direction: 1 | -1) =>
    row.current?.scrollBy({
      left: direction * row.current.clientWidth * 0.85,
      behavior: "smooth",
    });

  if (items.length === 0) return null;
  return (
    <section aria-label={title}>
      <div className="mb-3 flex items-center gap-1">
        <h2 className="mr-auto text-lg font-bold">{title}</h2>
        {([-1, 1] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => page(d)}
            aria-label={`Scroll ${title} ${d < 0 ? "back" : "forward"}`}
            className="hidden h-11 w-11 items-center justify-center transition-transform duration-150 active:translate-y-0.5 md:flex"
          >
            {d < 0 ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
          </button>
        ))}
        <Link
          href={href}
          className="flex min-h-11 items-center pl-2 underline underline-offset-4"
        >
          View all
        </Link>
      </div>
      <ul
        ref={row}
        className="hide-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 py-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {items.map((item) => (
          <li
            key={item.id}
            className="w-36 shrink-0 snap-start sm:w-40 lg:w-[calc((100%-6rem)/7)]"
          >
            <AlbumCard
              id={item.albumId!}
              title={item.title}
              subtitle={item.artist}
              image={item.image}
              sizes="180px"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
