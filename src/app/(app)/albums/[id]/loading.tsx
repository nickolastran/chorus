const Block = ({ className }: { className: string }) => (
  <div className={`bg-ink/10 ${className}`} />
);

/** Same grid and heights as the album page, so nothing jumps when it lands. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading album">
      <div className="mb-6 border-b-[3px] border-ink pt-1 pb-3 lg:mb-10">
        <Block className="h-9 w-3/4 sm:h-14 lg:h-20" />
      </div>
      <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-6 sm:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-12 lg:gap-x-10">
        <Block className="aspect-square self-start rounded-[4px] lg:col-span-4 lg:row-span-2 lg:rounded-[8px]" />
        <div className="space-y-3 lg:col-span-8">
          <Block className="h-6 w-40" />
          <Block className="h-5 w-28" />
        </div>
        <div className="col-span-full lg:col-span-8 lg:col-start-5">
          <Block className="mb-8 h-11 w-56" />
          <div className="h-24 border-b-[3px] border-ink sm:h-32 lg:h-40" />
          <div className="yellow-field h-31 sm:h-35" />
        </div>
      </div>
    </div>
  );
}
