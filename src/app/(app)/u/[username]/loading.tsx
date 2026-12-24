import { Block, Covers, Loading } from "@/components/skeleton";

export default function ProfileLoading() {
  return (
    <Loading label="profile">
      <div className="mb-14 flex flex-wrap gap-x-6 gap-y-5 lg:mb-20">
        <Block className="h-20 w-20 rounded-full" />
        <div className="flex-1 basis-64 space-y-3">
          <Block className="h-10 w-64 max-w-full lg:h-14" />
          <Block className="h-14 max-w-md" />
        </div>
      </div>
      <div className="mb-5 border-b-[3px] border-ink pb-3">
        <Block className="h-8 w-24" />
      </div>
      <Covers count={5} className="grid-cols-2 md:grid-cols-5" />
    </Loading>
  );
}
