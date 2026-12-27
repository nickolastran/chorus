import type { EventKind, GoogleEvent } from "@/lib/events";

type Sample = [string, number | null, string | null, string];

const SHOWS: Record<EventKind, Sample[]> = {
  concerts: [
    ["The Lowry Exchange", 71, null, "Manchester"],
    ["Ada Finch", 6, "Corn Exchange", "Leeds"],
    ["Gravemere with Anchorhold", 11, "The Foundry", "Sheffield"],
    ["Ines Okafor", 19, "Union Chapel", "London"],
    [
      "Tomasz Veil Trio: two sets, one table, no phones please",
      19,
      "The Blue Stair",
      "Glasgow",
    ],
    ["Carmela Ruiz", 43, "Olympia", "Dublin"],
    ["Dov Marchetti", null, "Hidden Door", "London"],
  ],
  festivals: [
    ["Long Field Weekend", 160, "Victoria Park", "London"],
    ["Harbour Sounds", 190, "Bristol Docks", "Bristol"],
  ],
  raves: [["Basement Arithmetic: all night", 9, "Unit 12", "London"]],
};

/** Sample shows in the listings' own shape: no year, and some gaps. The city
 *  "nowhere" has none, "offline" fails and
 *  "slow" takes its time. */
export async function fixtureEvents(
  kind: EventKind,
  artist: string,
  city: string,
): Promise<GoogleEvent[]> {
  if (city.toLowerCase() === "slow") {
    await new Promise((done) => setTimeout(done, 2500));
  }
  if (city.toLowerCase() === "offline") throw new Error("Fixture failure");
  const has = (value: string, q: string) =>
    value.toLowerCase().includes(q.toLowerCase());
  return SHOWS[kind]
    .filter(([name, , , town]) => has(name, artist) && has(town, city))
    .map(([title, ahead, venue, town], i) => {
      const day =
        ahead === null
          ? undefined
          : new Date(Date.now() + ahead * 86_400_000).toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric" },
            );
      return {
        title,
        date: day ? { start_date: day, when: `${day}, 8:00 PM` } : undefined,
        venue: venue ? { name: venue } : undefined,
        address: venue ? [venue, town] : [town],
        ticket_info:
          i === 0
            ? undefined
            : [{ link: "https://www.bandsintown.com/", link_type: "tickets" }],
      };
    });
}
