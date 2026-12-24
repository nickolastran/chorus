import { Heading } from "@/components/heading";
import Form from "next/form";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dayNumber, formatMonth, weekday } from "@/lib/dates";
import { getConcerts, hasTicketmasterKey } from "@/lib/ticketmaster";
import { Concert } from "@/types";

export const metadata: Metadata = { title: "Concerts · Chorus" };

type Props = { searchParams: Promise<{ q?: string; city?: string }> };

export default async function ConcertsPage({ searchParams }: Props) {
  const { q, city } = await searchParams;
  const available = hasTicketmasterKey();
  const concerts = available ? await getConcerts(q, city) : [];

  const months = new Map<string, Concert[]>();
  for (const c of concerts) {
    const key = c.date ? formatMonth(c.date) : "Date to be announced";
    months.set(key, [...(months.get(key) ?? []), c]);
  }

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
      <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <h1 className="type-page">Concerts</h1>
        {available && (
          <Form
            action="/concerts"
            role="search"
            aria-label="Concerts"
            className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4"
          >
            <label className="font-semibold">
              Artist
              <Input name="q" defaultValue={q} className="mt-1 font-normal" />
            </label>
            <label className="font-semibold">
              City
              <Input
                name="city"
                defaultValue={city}
                className="mt-1 font-normal"
              />
            </label>
            <Button
              type="submit"
              variant="primary"
              className="col-span-full justify-self-start"
            >
              Find concerts
            </Button>
          </Form>
        )}
      </div>

      <div className="space-y-10 lg:col-span-8">
        {concerts.length === 0 && (
          <p className="max-w-prose text-lg">
            {!available
              ? "Concert listings are switched off right now. Everything else on Chorus works as usual."
              : q || city
                ? "No upcoming shows matched. Try the artist without a city, or a bigger city nearby."
                : "No upcoming shows came back. Try again in a few minutes."}
          </p>
        )}
        {[...months].map(([month, shows]) => (
          <section key={month} aria-label={month}>
            <Heading>{month}</Heading>
            <ul>
              {shows.map((c, i) => (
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
        {concerts.length > 0 && (
          <p className="text-quiet">
            Listings and tickets come from Ticketmaster.
          </p>
        )}
      </div>
    </div>
  );
}
