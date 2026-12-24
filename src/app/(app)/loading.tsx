import { Block, Loading } from "@/components/skeleton";

export default function PageLoading() {
  return (
    <Loading label="page">
      <Block className="h-10 w-56 lg:h-14" />
      <Block className="mt-6 h-6 w-full max-w-xl" />
      <Block className="mt-3 h-6 w-2/3 max-w-md" />
    </Loading>
  );
}
