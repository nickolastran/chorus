// src/lib/events.ts
//
// Concerts, festivals and raves from Google's event listings, read through SerpApi. The key
// is optional: without SERPAPI_KEY the page says listings are switched off.
//
// The free plan is 250 searches a month and stops there, without a charge. So
// nothing is searched until somebody names a place or an artist and opens that
// kind of event, and each answer is kept for a day.
// ponytail: anyone can spend those searches by typing new cities. Ask people
// to log in first if the month starts running out.

import { nextDay, today } from "@/lib/dates";
import { FIXTURES } from "@/lib/fixtures/flag";
import { Show } from "@/types";

export const hasEventsKey = () => FIXTURES || Boolean(process.env.SERPAPI_KEY);

export type EventKind = "concerts" | "festivals" | "raves";

/** Google lists these apart: asking for one brings back little of the others. */
const ASK: Record<EventKind, { near: string; by: string }> = {
  concerts: { near: "concerts", by: "concert" },
  festivals: { near: "music festivals", by: "festival" },
  raves: { near: "raves", by: "rave" },
};

export interface GoogleEvent {
  title: string;
  /** "Sep 10" and "Sep 10, 8:30 PM". The year is only there sometimes. */
  date?: { start_date?: string; when?: string };
  venue?: { name?: string; link?: string };
  /** The venue first, then "Austin, TX". */
  address?: string[];
  ticket_info?: { link?: string; link_type?: string }[];
}

/** Soonest first, or null when the listings couldn't be read. */
export async function getShows(
  kind: EventKind,
  artist: string,
  city: string,
): Promise<Show[] | null> {
  const events = await getEvents(kind, artist, city).catch((error) => {
    // Only the reason: the address of the request has the key in it.
    console.error(`Event search failed: ${error.message}`);
    return null;
  });
  if (!events) return null;

  const now = today();
  return events
    .map((e, i) => {
      const { start_date, when } = e.date ?? {};
      const place = e.address?.at(-1);
      const venue = e.venue?.name ?? e.address?.[0] ?? null;
      const tickets = (e.ticket_info ?? []).filter((t) => isWeb(t.link));
      const link = tickets.find((t) => t.link_type === "tickets") ?? tickets[0];
      return {
        id: `${i}-${e.title}`,
        name: e.title,
        url:
          link?.link ??
          `https://www.google.com/search?${new URLSearchParams({ q: [e.title, venue, "tickets"].filter(Boolean).join(" ") })}`,
        date: nextDay(start_date, now, when),
        venue,
        city: place && place !== venue ? place : null,
      };
    })
    .sort((a, b) => (a.date ?? "9").localeCompare(b.date ?? "9"));
}

const isWeb = (link?: string) => /^https?:\/\//i.test(link ?? "");

async function getEvents(
  kind: EventKind,
  artist: string,
  city: string,
): Promise<GoogleEvent[]> {
  if (process.env.NODE_ENV !== "production" && FIXTURES) {
    const { fixtureEvents } = await import("@/lib/fixtures/events");
    return fixtureEvents(kind, artist, city);
  }

  // One spelling for one place, so "Austin" and " austin" cost one search.
  const tidy = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  const where = city ? ` in ${tidy(city)}` : "";
  const params = new URLSearchParams({
    engine: "google_events",
    q: artist
      ? `${tidy(artist)} ${ASK[kind].by}${where}`
      : `${ASK[kind].near}${where}`,
    api_key: process.env.SERPAPI_KEY ?? "",
  });
  const res = await fetch(`https://serpapi.com/search.json?${params}`, {
    next: { revalidate: 86_400 },
    // A place nobody has asked about yet can take over 20 seconds.
    signal: AbortSignal.timeout(50_000),
  });
  if (!res.ok) throw new Error(String(res.status));
  // Nothing found is a success with no list in it.
  return (await res.json()).events_results ?? [];
}
