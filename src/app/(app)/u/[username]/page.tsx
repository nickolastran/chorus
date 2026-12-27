import { Heading } from "@/components/heading";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import {
  getEntryCount,
  getFollowCounts,
  getLikedIds,
  getProfileByUsername,
  getTopAlbums,
  getUserEntries,
  isFollowing,
} from "@/lib/queries";
import { FeedEntry } from "@/components/feed-entry";
import { FollowButton } from "@/components/follow-button";
import { Artwork } from "@/components/artwork";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getProfileByUsername((await params).username);
  if (!profile) return { title: "Profile · Chorus" };
  const who = profile.display_name || profile.username;
  return {
    title: `${who} · Chorus`,
    description: profile.bio ?? `${who}'s music diary on Chorus.`,
  };
}

export default async function ProfilePage({ params }: Props) {
  const profile = await getProfileByUsername((await params).username);
  if (!profile) notFound();

  const { userId } = await getSession();
  const [entries, top, counts, following, logged] = await Promise.all([
    getUserEntries(profile.id, 12),
    getTopAlbums(profile.id),
    getFollowCounts(profile.id),
    isFollowing(userId, profile.id),
    getEntryCount(profile.id),
  ]);

  const liked = await getLikedIds(
    userId,
    entries.map((e) => e.id),
  );
  const isMe = userId === profile.id;

  const who = profile.display_name || profile.username;
  const library = `/u/${profile.username}/library`;
  const picked = new Map(top.map((a) => [a.position, a]));
  const firstEmpty = [1, 2, 3, 4, 5].find((n) => !picked.has(n));

  return (
    <div className="space-y-14 lg:space-y-20">
      <header className="flex flex-wrap items-start gap-x-6 gap-y-5">
        <Avatar url={profile.avatar_url} name={profile.username} size={80} />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="type-page">{who}</h1>
          <p className="mt-1 text-quiet">@{profile.username}</p>
          {profile.bio && (
            <p className="mt-3 max-w-[62ch] font-voice text-voice wrap-anywhere whitespace-pre-wrap">
              {profile.bio}
            </p>
          )}
          <p className="mt-2 flex flex-wrap items-center gap-x-6">
            <Link
              href={library}
              className="flex min-h-11 items-center underline underline-offset-4"
            >
              {logged} logged
            </Link>
            <span>
              {counts.followers === 1
                ? "1 follower"
                : `${counts.followers} followers`}
            </span>
            <span>{counts.following} following</span>
          </p>
        </div>
        {isMe ? (
          <Button asChild variant="outline">
            <Link href="/settings">Edit profile</Link>
          </Button>
        ) : (
          <FollowButton
            targetId={profile.id}
            name={who}
            following={following}
            signedIn={Boolean(userId)}
          />
        )}
      </header>

      <section aria-labelledby="top-5">
        <Heading id="top-5" className="mb-5">
          Top 5
        </Heading>
        {top.length === 0 && !isMe ? (
          <p className="text-lg">{who} hasn&apos;t picked a top 5 yet.</p>
        ) : (
          <ol className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-5 lg:gap-x-6">
            {[1, 2, 3, 4, 5].map((n) => {
              const album = picked.get(n);
              if (!album && !isMe) return null;
              return (
                <li
                  key={n}
                  value={n}
                  className="max-md:first:col-span-2 max-md:first:[&_span]:text-lg"
                >
                  {album ? (
                    <Link
                      href={`/albums/${album.album_id}`}
                      className="group block"
                    >
                      <Artwork
                        src={album.image_url}
                        title={album.album_name}
                        sizes="(min-width: 768px) 20vw, 90vw"
                      />
                      <Number n={n} />
                      <span className="block leading-snug font-bold wrap-anywhere">
                        <span className="drawn">{album.album_name}</span>
                      </span>
                      <span className="block text-quiet">
                        {album.artist_name}
                      </span>
                    </Link>
                  ) : (
                    <Link
                      href="/settings#top-5"
                      className={`flex aspect-square flex-col justify-between rounded-[4px] p-3 lg:p-4 lg:rounded-[8px] ${
                        n === firstEmpty
                          ? "yellow-field"
                          : "border-[1.5px] border-dashed border-quiet"
                      }`}
                    >
                      <Number n={n} />
                      <span className="font-semibold underline underline-offset-4">
                        Choose<span className="sr-only"> number {n}</span>
                      </span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section
        aria-labelledby="recent"
        className="grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-12"
      >
        <div className="lg:col-span-4">
          <h2 id="recent" className="type-heading">
            Lately
          </h2>
          {entries.length > 0 && (
            <Link
              href={library}
              className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4"
            >
              See the whole library
            </Link>
          )}
        </div>
        {entries.length === 0 ? (
          <p className="text-lg lg:col-span-8">
            {isMe
              ? "Rate an album and it shows up here."
              : `${who} hasn't logged an album yet.`}
          </p>
        ) : (
          <ul className="border-b border-ink/20 lg:col-span-8">
            {entries.map((e) => (
              <FeedEntry
                key={e.id}
                entry={e}
                liked={liked.has(e.id)}
                signedIn={Boolean(userId)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const Number = ({ n }: { n: number }) => (
  <span
    aria-hidden
    className="rise mt-3 mb-1 block type-title text-[clamp(2.75rem,5vw,4.5rem)]!"
    style={{ "--i": n } as React.CSSProperties}
  >
    {n}
  </span>
);
