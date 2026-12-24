import { Heading } from "@/components/heading";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AlbumCard } from "@/components/album-card";
import { SpineShelf } from "@/components/spine-shelf";
import { Tabs } from "@/components/tabs";
import { Button } from "@/components/ui/button";
import { formatMonth } from "@/lib/dates";
import {
  getEntryCount,
  getProfileByUsername,
  getUserEntries,
} from "@/lib/queries";
import { getSession } from "@/lib/session";
import { getTrackCounts } from "@/lib/spotify";
import { EntryDetail } from "@/types";

type Props = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ view?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}'s library · Chorus` };
}

/** The music diary: everything this listener has logged, newest first,
 *  grouped by the month they listened. */
export default async function LibraryPage({ params, searchParams }: Props) {
  const profile = await getProfileByUsername((await params).username);
  if (!profile) notFound();
  const grid = (await searchParams).view === "grid";

  const [entries, count, { userId }] = await Promise.all([
    getUserEntries(profile.id, 200),
    getEntryCount(profile.id),
    getSession(),
  ]);
  const tracks = grid
    ? {}
    : Object.fromEntries(await getTrackCounts(entries.map((e) => e.album_id)));

  const months = new Map<string, EntryDetail[]>();
  for (const e of entries) {
    const key = e.listened_on.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), e]);
  }

  const who = profile.display_name || profile.username;
  const home = `/u/${profile.username}/library`;

  return (
    <>
      <Link
        href={`/u/${profile.username}`}
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        {who}
      </Link>
      <h1 className="type-page">Library</h1>
      <p className="mt-2 mb-4 text-lg">
        {count === 1 ? "1 album" : `${count} albums`} logged
        {count > entries.length && `, latest ${entries.length} shown`}
      </p>

      {entries.length === 0 ? (
        <div className="border-t-[3px] border-ink pt-6">
          <p className="mb-5 max-w-prose text-lg">
            {userId === profile.id
              ? "Rate an album and it goes on the shelf, filed under the month you heard it."
              : `${who} hasn't logged an album yet.`}
          </p>
          <Button asChild>
            <Link href="/dashboard">Browse new albums</Link>
          </Button>
        </div>
      ) : (
        <>
          <Tabs
            label="View"
            current={grid ? `${home}?view=grid` : home}
            items={[
              { href: home, label: "Shelf" },
              { href: `${home}?view=grid`, label: "Grid" },
            ]}
          />
          {!grid && entries.some((e) => e.body) && (
            <p className="mt-4 text-quiet">The solid spines have a review.</p>
          )}
          {grid ? (
            [...months].map(([month, items]) => (
              <section key={month} aria-labelledby={month} className="mt-8">
                <Heading id={month} className="mb-4">
                  {formatMonth(month)}
                </Heading>
                <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-4 md:grid-cols-6 lg:grid-cols-8">
                  {items.map((e) => (
                    <AlbumCard
                      key={e.id}
                      id={e.album_id}
                      title={e.album_name}
                      subtitle={e.artist_name}
                      image={e.image_url}
                      rating={e.rating}
                    />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-10">
              {[...months].map(([month, items]) => (
                <SpineShelf
                  key={month}
                  id={month}
                  label={formatMonth(month)}
                  entries={items}
                  tracks={tracks}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
