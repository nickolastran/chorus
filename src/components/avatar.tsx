import { cn } from "@/lib/utils";

/** Falls back to an initial when a profile has no picture.
 *
 *  Deliberately a plain <img>: older profiles can point avatar_url at any
 *  host, and routing those through next/image would send the optimizer there.
 *  Uploads are already shrunk, so there is nothing to optimise anyway. */
export function Avatar({
  url,
  name,
  size = 40,
  className,
}: {
  url?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink/10 font-bold text-quiet uppercase",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={name}
          width={size}
          height={size}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        name.charAt(0)
      )}
    </span>
  );
}
