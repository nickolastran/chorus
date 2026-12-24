import Link from "next/link";
import type { Metadata } from "next";
import { FeedEntry } from "@/components/feed-entry";
import { Tabs } from "@/components/tabs";
import { Button } from "@/components/ui/button";
import { getFollowingFeed, getGlobalFeed, getLikedIds } from "@/lib/queries";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Feed · Chorus" };

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function FeedPage({ searchParams }: Props) {
  const following = (await searchParams).tab === "following";
  const { userId } = await getSession();

  const entries =
    following && userId
      ? await getFollowingFeed(userId)
      : await getGlobalFeed();
  const liked = await getLikedIds(
    userId,
    entries.map((e) => e.id),
  );

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-12">
      <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <h1 className="type-page">Feed</h1>
        <p className="mt-3 hidden max-w-xs text-lg lg:block">
          What people are hearing, newest first.
        </p>
        <Button
          asChild
          variant="primary"
          className="mt-6 hidden lg:flex lg:w-fit"
        >
          <Link href="/search">Find an album to rate</Link>
        </Button>
      </div>

      <div className="lg:col-span-8">
        <Tabs
          label="Feed"
          current={following ? "/feed?tab=following" : "/feed"}
          items={[
            { href: "/feed", label: "Everyone" },
            { href: "/feed?tab=following", label: "Following" },
          ]}
        />
        {entries.length === 0 ? (
          <div className="py-10">
            <p className="mb-5 max-w-prose text-lg">
              {following
                ? "Follow a few people and what they log shows up here. The names in the Everyone tab are a good place to start."
                : "Nobody has logged an album yet. Rate one and yours will be the first."}
            </p>
            <Button asChild>
              <Link href={following ? "/feed" : "/dashboard"}>
                {following ? "See everyone" : "Browse new albums"}
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="-mt-px">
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
      </div>
    </div>
  );
}
