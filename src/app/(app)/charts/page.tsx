import type { Metadata } from "next";
import { Suspense } from "react";
import { CountryPicker } from "@/components/country-picker";
import { MusicRow } from "@/components/music-row";
import { Block, Loading } from "@/components/skeleton";
import { Tabs } from "@/components/tabs";
import { getChart, type ChartKind } from "@/lib/charts";
import { asCountry, inCountry } from "@/lib/countries";
import { formatDay } from "@/lib/dates";

type Props = { searchParams: Promise<{ country?: string; type?: string }> };

const read = async (params: Props["searchParams"]) => {
  const { country, type } = await params;
  const kind: ChartKind = type === "songs" ? "songs" : "albums";
  return { country: asCountry(country), kind };
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { country, kind } = await read(searchParams);
  return { title: `Top ${kind} in ${inCountry(country)} · Chorus` };
}

export default async function ChartsPage({ searchParams }: Props) {
  const { country, kind } = await read(searchParams);
  const href = (type: ChartKind) => `/charts?country=${country}&type=${type}`;

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
      <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <h1 className="type-page">Top 100</h1>
        <p className="mt-3 mb-6 max-w-md text-lg">
          The most played {kind} in {inCountry(country)} right now.
        </p>
        <div className="max-w-md">
          <CountryPicker country={country} type={kind} />
        </div>
      </div>
      <div className="lg:col-span-8">
        <Tabs
          label="Chart"
          current={href(kind)}
          items={[
            { href: href("albums"), label: "Albums" },
            { href: href("songs"), label: "Songs" },
          ]}
        />
        <Suspense key={country + kind} fallback={<Rows />}>
          <Chart country={country} kind={kind} />
        </Suspense>
      </div>
    </div>
  );
}

async function Chart({ country, kind }: { country: string; kind: ChartKind }) {
  const { items, updated } = await getChart(country, kind);
  if (items.length === 0) {
    return (
      <p className="mt-6 max-w-prose text-lg">
        This chart didn&apos;t load. Pick another country, or try again in a few
        minutes.
      </p>
    );
  }
  return (
    <>
      <ol className="mt-4 gap-x-10 sm:columns-2">
        {items.map((item) => (
          <li key={item.id} className="break-inside-avoid">
            <MusicRow item={item} />
          </li>
        ))}
      </ol>
      <p className="mt-6 text-quiet">
        Charts and covers come from Apple Music
        {updated &&
          `, updated ${formatDay(new Date(updated).toISOString().slice(0, 10))}`}
        .
      </p>
    </>
  );
}

const Rows = () => (
  <Loading label="the chart" className="mt-4 gap-x-10 sm:columns-2">
    {Array.from({ length: 20 }, (_, i) => (
      <div
        key={i}
        className="grid break-inside-avoid grid-cols-[1.75rem_3.5rem_minmax(0,1fr)] items-center gap-3 py-2"
      >
        <span />
        <Block className="aspect-square rounded-[4px]" />
        <Block className="h-10 w-3/4" />
      </div>
    ))}
  </Loading>
);
