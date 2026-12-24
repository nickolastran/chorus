import { cn } from "@/lib/utils";

/** A still block where something will be. Nothing pulses. */
export const Block = ({ className }: { className?: string }) => (
  <div className={cn("bg-ink/10", className)} />
);

export const Loading = ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div role="status" aria-label={`Loading ${label}`} className={className}>
    {children}
  </div>
);

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

const cover = "aspect-square rounded-[4px] lg:rounded-[8px]";

export const Covers = ({
  count,
  className = "grid-cols-3 md:grid-cols-6",
}: {
  count: number;
  className?: string;
}) => (
  <div className={cn("grid gap-x-3 gap-y-6 sm:gap-x-4", className)}>
    {times(count).map((i) => (
      <div key={i}>
        <Block className={cover} />
        <Block className="mt-2 h-10 w-3/4 sm:h-12" />
      </div>
    ))}
  </div>
);

/** Same shape as a written <FeedEntry>. */
export const Entries = ({ count }: { count: number }) => (
  <div>
    {times(count).map((i) => (
      <div
        key={i}
        className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 border-t border-ink/20 py-7 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6"
      >
        <Block className={cn(cover, "self-start sm:row-span-2")} />
        <div className="space-y-2">
          <Block className="h-5 w-40" />
          <Block className="h-5 w-28" />
        </div>
        <Block className="col-span-full mt-3 h-24 sm:col-span-1 sm:col-start-2" />
      </div>
    ))}
  </div>
);
