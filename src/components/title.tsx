import { cn } from "@/lib/utils";

/** Long titles need smaller type to stay a title and not become a wall. */
const sizeFor = (text: string) =>
  text.length <= 16
    ? "text-[clamp(2.75rem,8.6vw,7.5rem)]"
    : text.length <= 32
      ? "text-[clamp(2.25rem,6vw,5.25rem)]"
      : text.length <= 52
        ? "text-[clamp(1.875rem,4.4vw,3.75rem)]"
        : "text-[clamp(1.625rem,3.4vw,3rem)]";

/** The page title on album and artist pages, uncovered once from behind a
 *  rule. See `.title-reveal` in globals.css. */
export function Title({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={cn("title-reveal", className)}>
      <h1
        className={cn(
          "type-title -ml-[0.05em] pt-1 pb-[0.22em]",
          sizeFor(children),
        )}
      >
        {children}
      </h1>
    </div>
  );
}
