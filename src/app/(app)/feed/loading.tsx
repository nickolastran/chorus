import { Block, Entries, Loading } from "@/components/skeleton";

export default function FeedLoading() {
  return (
    <Loading
      label="feed"
      className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-12"
    >
      <Block className="h-9 w-32 lg:col-span-4 lg:h-14" />
      <div className="lg:col-span-8">
        <div className="h-11" />
        <Entries count={4} />
      </div>
    </Loading>
  );
}
