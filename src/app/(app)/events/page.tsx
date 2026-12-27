import { Heading } from "@/components/heading";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { Block, Loading } from "@/components/skeleton";
import { EventForm } from "@/components/event-form";
import { Tabs } from "@/components/tabs";
import type { Metadata } from "next";
import { CITY_COOKIE } from "@/lib/city-cookie";
import { getShows, hasEventsKey, type EventKind } from "@/lib/events";
import { dayNumber, formatMonth, weekday } from "@/lib/dates";
import { Show } from "@/types";

export const metadata: Metadata = { title: "Events · Chorus" };

type Props = {
  searchParams: Promise<{ q?: string; city?: string; type?: string }>;
};

const KINDS: { kind: EventKind; label: string }[] = [
  { kind: "concerts", label: "Concerts" },
  { kind: "festivals", label: "Festivals" },
  { kind: "raves", label: "Raves" },
];

export default async function EventsPage({ searchParams }: Props) {
  const asked = await searchParams;
  const remembered = (await cookies()).get(CITY_COOKIE)?.value ?? "";
  const q = clean(asked.q);
  // Arriving without a search picks up where they left off.
  const city = clean(asked.city ?? (q ? "" : remembered));

  const { kind } = KINDS.find((k) => k.kind === asked.type) ?? KINDS[0];
  const hrefOf = (type: EventKind) =>
    `/events?${new URLSearchParams({ type, ...(city && { city }), ...(q && { q }) })}`;

  const available = hasEventsKey();
  const searched = Boolean(q || city);

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
      <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <h1 className="type-page">Events</h1>
        {available && <EventForm kind={kind} artist={q} city={city} />}
      </div>
      <div className="space-y-8 lg:col-span-8">
        {available && (
          <Tabs
            label="Kind of event"
            current={hrefOf(kind)}
            items={KINDS.map((k) => ({ href: hrefOf(k.kind), label: k.label }))}
            prefetch={false}
          />
        )}
        {available && searched ? (
          <Suspense
            key={`${kind}|${q}|${city}`}
            fallback={<Searching kind={kind} />}
          >
            <Shows kind={kind} artist={q} city={city} />
          </Suspense>
        ) : (
          <p className="max-w-prose text-lg">
            {available
              ? "Type your city to see what's on nearby, or an artist to see where they're playing."
              : "Event listings are switched off right now. Everything else on Chorus works as usual."}
          </p>
        )}
      </div>
    </div>
  );
}

/** The first search for a place really does take this long. */
const Searching = ({ kind }: { kind: EventKind }) => (
  <Loading label={kind}>
    <p className="max-w-prose text-lg">
      Looking for {kind}. A new search can take up to half a minute.
    </p>
    <Block className="mt-8 h-9 w-56" />
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-4 border-b border-ink/20 py-4 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-6"
      >
        <Block className="h-16 w-16" />
        <Block className="h-12 w-3/4" />
      </div>
    ))}
  </Loading>
);

async function Shows({
  kind,
  artist,
  city,
}: {
  kind: EventKind;
  artist: string;
  city: string;
}) {
  const found = await getShows(kind, artist, city);
  const shows = found ?? [];

  const months = new Map<string, Show[]>();
  for (const c of shows) {
    const key = c.date ? formatMonth(c.date) : "Date to be announced";
    months.set(key, [...(months.get(key) ?? []), c]);
  }

  return (
    <div className="space-y-10">
      {shows.length === 0 && (
        <p className="max-w-prose text-lg">
          {!found
            ? "The listings didn't load. Try again in a few minutes."
            : `No upcoming ${kind} matched ${[artist, city].filter(Boolean).join(" in ")}. ${artist && city ? "Try the artist without a city, or a bigger city nearby." : "Check the spelling, or try a bigger city nearby."}`}
        </p>
      )}
      {[...months].map(([month, list]) => (
        <section key={month} aria-label={month}>
          <Heading>{month}</Heading>
          <ul>
            {list.map((c, i) => (
              <li
                key={c.id}
                className="group relative grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-4 border-b border-ink/20 py-4 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-x-6"
              >
                {c.date ? (
                  <time dateTime={c.date}>
                    <span
                      style={{ "--i": Math.min(i, 8) } as React.CSSProperties}
                      className="rise block type-title text-[2.5rem] whitespace-nowrap sm:text-[3.5rem]"
                    >
                      {dayNumber(c.date)}
                    </span>
                    <span className="text-sm text-quiet">
                      {weekday(c.date)}
                    </span>
                  </time>
                ) : (
                  <span aria-hidden />
                )}
                <div>
                  <h3 className="text-lg leading-snug font-bold wrap-anywhere">
                    {/* The link covers the row, so the row is the target. */}
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-4 group-hover:underline after:absolute after:inset-0"
                    >
                      {c.name}
                    </a>
                  </h3>
                  <p className="text-quiet">
                    {[c.venue, c.city].filter(Boolean).join(", ") ||
                      "Venue to be announced"}
                  </p>
                </div>
                <span className="hidden font-semibold underline underline-offset-4 sm:block">
                  Tickets
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {shows.length > 0 && (
        <p className="text-quiet">
          Listings come from Google. Tickets are sold by the sites they link to.
        </p>
      )}
    </div>
  );
}

const clean = (value?: string | string[]) =>
  (typeof value === "string" ? value : "").trim().slice(0, 80);
