import { Block, Loading } from "@/components/skeleton";

export default function ReviewLoading() {
  return (
    <Loading
      label="review"
      className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12"
    >
      <div className="lg:col-span-4">
        <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-end gap-4 sm:grid-cols-[9rem_minmax(0,1fr)] lg:block">
          <Block className="aspect-square rounded-[4px] lg:rounded-[8px]" />
          <Block className="h-16 w-3/4 lg:mt-5" />
        </div>
        <div className="mt-8 h-24 border-b-[3px] border-ink sm:h-32 lg:h-40" />
      </div>
      <div className="lg:col-span-8">
        <Block className="mb-4 h-11 w-60" />
        <div className="border-t-[3px] border-ink" />
        <Block className="mt-7 h-64 max-w-[62ch]" />
      </div>
    </Loading>
  );
}
