import { Heading } from "@/components/heading";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { MusicItem } from "@/types";

/** One line of a list: the number stands beside the cover, not on it. */
export function MusicRow({ item }: { item: MusicItem }) {
  return (
    <Link
      href={item.href ?? `/albums/${item.albumId}`}
      // Looking an album up costs a search, so not until it is clicked.
      prefetch={item.href ? false : undefined}
      title={`${item.title} by ${item.artist}`}
      className={`group grid items-center gap-3 py-2 ${
        item.rank
          ? "grid-cols-[1.75rem_3.5rem_minmax(0,1fr)]"
          : "grid-cols-[3.5rem_minmax(0,1fr)]"
      }`}
    >
      {item.rank && (
        <span className="text-right text-lg text-quiet font-stretch-condensed transition-[font-stretch,color] duration-200 group-hover:text-ink group-hover:font-stretch-expanded">
          {item.rank}
        </span>
      )}
      <Artwork
        src={item.image}
        title={item.title}
        sizes="56px"
        className="lg:rounded-[4px]"
      />
      <span>
        <span className="block truncate font-semibold">
          <span className="drawn">{item.title}</span>
        </span>
        <span className="block truncate text-sm text-quiet">{item.artist}</span>
      </span>
    </Link>
  );
}

const SHOWN = 10;

/** A titled list that shows ten and keeps the rest a click away: on their own
 *  page if there is one, otherwise folded up below. */
export function MusicList({
  title,
  items,
  more,
  wide = false,
}: {
  title: string;
  items: MusicItem[];
  /** The page with the whole list. */
  more?: { href: string; label: string };
  /** Runs down two columns where there is room for them. */
  wide?: boolean;
}) {
  const songs = items.filter((item) => item.albumId || item.href);
  if (songs.length === 0) return null;
  const rows = (list: MusicItem[], start: number) => (
    <ol start={start} className={wide ? "gap-x-10 sm:columns-2" : undefined}>
      {list.map((item) => (
        <li key={item.id} className="break-inside-avoid">
          <MusicRow item={item} />
        </li>
      ))}
    </ol>
  );
  return (
    <section aria-label={title}>
      <Heading className={wide ? "mb-3" : "mb-3 md:max-lg:text-lg"}>
        {title}
      </Heading>
      {rows(songs.slice(0, SHOWN), 1)}
      {more && (
        <Link
          href={more.href}
          className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4"
        >
          {more.label}
        </Link>
      )}
      {!more && songs.length > SHOWN && (
        <details className="group">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center font-semibold underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">
              Show {songs.length - SHOWN} more
            </span>
            <span className="hidden group-open:inline">Show fewer</span>
          </summary>
          {rows(songs.slice(SHOWN), SHOWN + 1)}
        </details>
      )}
    </section>
  );
}
