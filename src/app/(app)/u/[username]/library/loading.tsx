import { Block, Loading } from "@/components/skeleton";

export default function LibraryLoading() {
  return (
    <Loading label="library">
      <div className="h-11" />
      <Block className="h-10 w-48 lg:h-14" />
      <Block className="mt-10 mb-4 h-8 w-56" />
      <Block className="h-64 w-80 max-w-full" />
      <div className="border-t-[3px] border-ink" />
    </Loading>
  );
}
