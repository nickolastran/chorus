import { Block, Covers, Loading } from "@/components/skeleton";

export default function SearchLoading() {
  return (
    <Loading label="results">
      <Block className="mb-12 h-10 w-56 lg:h-14" />
      <Covers count={12} />
    </Loading>
  );
}
