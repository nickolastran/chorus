import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";

/** A cover in a grid or a row, with its words underneath and never on top. */
export function AlbumCard({
  id,
  title,
  subtitle,
  image,
  rating,
  sizes = "(min-width: 768px) 200px, 33vw",
}: {
  id: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  rating?: number | null;
  sizes?: string;
}) {
  return (
    <Link
      href={`/albums/${id}`}
      title={subtitle ? `${title}, ${subtitle}` : title}
      className="group block"
    >
      <Artwork src={image} title={title} sizes={sizes} />
      <span className="mt-2 line-clamp-2 text-sm leading-snug font-semibold wrap-anywhere sm:text-base sm:leading-snug">
        <span className="drawn">{title}</span>
      </span>
      {subtitle && (
        <span className="line-clamp-1 text-sm text-quiet">{subtitle}</span>
      )}
      <StarRating rating={rating} size={14} className="mt-1" />
    </Link>
  );
}
