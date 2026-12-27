import Image from "next/image";
import { cn } from "@/lib/utils";

/** Album artwork, under Spotify's rules: shown whole and still. Never crop,
 *  tint, cover, scale or animate it, and keep these corner sizes. An album
 *  with no picture gets its title set in the space. */
export function Artwork({
  src,
  title,
  alt = `Cover of ${title}`,
  sizes,
  priority,
  className,
}: {
  src?: string | null;
  title: string;
  /** For the few square pictures that are not covers. */
  alt?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-[4px] bg-surface lg:rounded-[8px]",
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          // Apple's chart covers arrive at the size asked for.
          unoptimized={src.includes(".mzstatic.com/") || undefined}
          className="object-contain"
        />
      ) : (
        <span
          role="img"
          aria-label={`${title}, no picture available`}
          className="absolute inset-0 flex items-end border border-ink/20 p-[8%] leading-none font-bold text-quiet font-stretch-condensed"
        >
          {title}
        </span>
      )}
    </div>
  );
}
