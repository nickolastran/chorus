"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/lib/actions";
import { toast } from "@/lib/toast";

export function FollowButton({
  targetId,
  name,
  following,
  signedIn,
}: {
  targetId: string;
  name: string;
  following: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [isFollowing, setIsFollowing] = useState(following);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    if (pending) return;
    if (!signedIn) return router.push("/login");
    const before = isFollowing;
    setFailed(false);
    setIsFollowing(!before);
    startTransition(async () => {
      const res = await toggleFollow(targetId).catch(() => null);
      if (typeof res?.following === "boolean") {
        toast(res.following ? `You follow ${name}` : `You unfollowed ${name}`);
        return setIsFollowing(res.following);
      }
      setIsFollowing(before);
      setFailed(true);
    });
  };

  return (
    <div>
      <Button
        onClick={onClick}
        aria-disabled={pending}
        variant={isFollowing ? "outline" : "primary"}
        aria-pressed={isFollowing}
        // The outline version has a border, so this one needs its width too.
        className={isFollowing ? undefined : "border-[1.5px] border-yellow"}
      >
        <span className="sr-only">{isFollowing ? "Following" : "Follow"}</span>
        {/* Both words share one box, so the button keeps its width. */}
        <span aria-hidden className="grid overflow-hidden">
          {["Follow", "Following"].map((word, i) => (
            <span
              key={word}
              className="col-start-1 row-start-1 text-center transition-transform duration-200 ease-out"
              style={{
                transform: `translateY(${(i - Number(isFollowing)) * 100}%)`,
              }}
            >
              {word}
            </span>
          ))}
        </span>
      </Button>
      {failed && (
        <p role="alert" className="mt-2 text-red">
          That didn&apos;t save. Try again.
        </p>
      )}
    </div>
  );
}
