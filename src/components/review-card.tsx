import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";
import { EntryDetail } from "@/types";

/** A review out of context, so it leads with the words and names its album. */
export function ReviewCard({ entry }: { entry: EntryDetail }) {
  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 border-t border-ink/20 py-5">
      <Artwork
        src={entry.image_url}
        title={entry.album_name}
        sizes="64px"
        className="self-start lg:rounded-[4px]"
      />
      <div>
        <Link href={`/reviews/${entry.id}`} className="group block">
          <span className="line-clamp-4 font-voice text-voice">
            {entry.body}
          </span>
          <span className="mt-2 block font-semibold">
            <span className="drawn">{entry.album_name}</span>
          </span>
        </Link>
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-quiet">
          {entry.display_name || entry.username}
          <StarRating rating={entry.rating} size={14} />
        </p>
      </div>
    </li>
  );
}
