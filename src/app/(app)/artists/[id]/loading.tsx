import { Block, Loading } from "@/components/skeleton";

export default function ArtistLoading() {
  return (
    <Loading label="artist">
      <div className="mb-6 border-b-[3px] border-ink pt-1 pb-3 lg:mb-10">
        <Block className="h-11 w-2/3 sm:h-16 lg:h-28" />
      </div>
      <div className="grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
        <Block className="aspect-square w-32 rounded-[4px] sm:w-44 lg:col-span-4 lg:w-auto lg:rounded-[8px]" />
        <Block className="h-80 lg:col-span-8" />
      </div>
    </Loading>
  );
}
