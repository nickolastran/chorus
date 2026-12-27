"use client";

import { useState, useTransition } from "react";
import { Artwork } from "@/components/artwork";
import { Combobox } from "@/components/combobox";
import { RollingNumber } from "@/components/rolling-number";
import { Button } from "@/components/ui/button";
import { removeTopAlbum, setTopAlbum } from "@/lib/actions";
import { suggestFrom, type Suggestion } from "@/lib/suggest";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { UNDO_WINDOW, useDelayed } from "@/lib/use-delayed";
import { TopAlbum } from "@/types";

type Choice = Pick<
  TopAlbum,
  "album_id" | "album_name" | "artist_name" | "image_url"
>;

const load = suggestFrom("/api/albums");

/** Five numbered places. A choice shows at once and goes back if it doesn't
 *  save; an album taken out can be put back for a few seconds. */
export function TopAlbumsEditor({ initial }: { initial: TopAlbum[] }) {
  const [picks, setPicks] = useState<Record<number, Choice | undefined>>(() =>
    Object.fromEntries(initial.map((a) => [a.position, a])),
  );
  const [choosing, setChoosing] = useState<number | null>(null);
  const [removed, setRemoved] = useState<number | null>(null);
  const [error, setError] = useState<{ n: number; text: string } | null>(null);
  const [, startTransition] = useTransition();
  const removing = useDelayed();

  const put = (n: number, pick: Choice | undefined) =>
    setPicks((all) => ({ ...all, [n]: pick }));
  const count = [1, 2, 3, 4, 5].filter((n) => picks[n] && n !== removed).length;

  const choose = (n: number, hit: Suggestion) => {
    const before = picks[n];
    const pick = {
      album_id: hit.id,
      album_name: hit.title,
      artist_name: hit.detail ?? "",
      image_url: hit.image ?? null,
    };
    // Filling a place that is being emptied replaces the removal.
    if (removed === n) removing.cancel();
    if (removed === n) setRemoved(null);
    setError(null);
    setChoosing(null);
    put(n, pick);
    const form = new FormData();
    Object.entries(pick).forEach(([k, v]) => form.set(k, v ?? ""));
    startTransition(async () => {
      const res = await setTopAlbum(n, form).catch(() => ({
        error: "offline",
      }));
      if (!("error" in res))
        return toast(`${pick.album_name} is your number ${n}`);
      put(n, before);
      setError({ n, text: "That didn't save, so we put it back. Try again." });
    });
  };

  const remove = (n: number) => {
    const before = picks[n];
    removing.flush();
    setError(null);
    setChoosing(null);
    setRemoved(n);
    removing.start(async () => {
      const res = await removeTopAlbum(n).catch(() => ({ error: "offline" }));
      setRemoved((now) => (now === n ? null : now));
      if ("error" in res) {
        put(n, before);
        setError({ n, text: "That didn't come out. Try again." });
      } else put(n, undefined);
    }, UNDO_WINDOW);
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <p role="status" className="text-lg font-bold">
          <RollingNumber value={count} /> of 5
        </p>
        <div aria-hidden className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className="h-3 w-6 border-[1.5px] border-ink">
              <span
                className={cn(
                  "block h-full origin-left bg-ink transition-transform duration-200 ease-out",
                  n > count && "scale-x-0",
                )}
              />
            </span>
          ))}
        </div>
      </div>
      <ol className="border-b border-ink/20">
        {[1, 2, 3, 4, 5].map((n) => {
          const pick = n === removed ? undefined : picks[n];
          return (
            <li key={n} className="border-t border-ink/20 py-3">
              <div className="flex min-h-14 flex-wrap items-center gap-x-4">
                <span className="w-6 text-xl font-extrabold font-stretch-expanded">
                  {n}
                </span>
                {pick && (
                  <Artwork
                    src={pick.image_url}
                    title={pick.album_name}
                    sizes="56px"
                    className="w-14 shrink-0 lg:rounded-[4px]"
                  />
                )}
                <p className="min-w-0 flex-1 leading-snug">
                  {pick ? (
                    <>
                      <span className="line-clamp-2 font-semibold wrap-anywhere">
                        {pick.album_name}
                      </span>
                      <span className="block truncate text-sm text-quiet">
                        {pick.artist_name}
                      </span>
                    </>
                  ) : (
                    <span className="text-quiet">
                      {n === removed ? "Removed" : "Empty"}
                    </span>
                  )}
                </p>
                <div
                  className={cn(
                    "-mx-2 flex",
                    pick && "max-sm:w-full max-sm:pl-10",
                  )}
                >
                  {n === removed ? (
                    <Button
                      variant="quiet"
                      onClick={() => {
                        removing.cancel();
                        setRemoved(null);
                      }}
                    >
                      Undo
                    </Button>
                  ) : (
                    <Button
                      variant="quiet"
                      aria-expanded={choosing === n}
                      aria-label={
                        pick ? `Change number ${n}` : `Choose number ${n}`
                      }
                      onClick={() => setChoosing(choosing === n ? null : n)}
                    >
                      {pick ? "Change" : "Choose"}
                    </Button>
                  )}
                  {pick && (
                    <Button
                      variant="quiet"
                      aria-label={`Remove ${pick.album_name}`}
                      onClick={() => remove(n)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
              {error?.n === n && (
                <p role="alert" className="mt-2 text-red">
                  {error.text}
                </p>
              )}
              {choosing === n && (
                <Combobox
                  autoFocus
                  label={`Album for number ${n}`}
                  placeholder="Album or artist"
                  load={load}
                  onPick={(hit) => choose(n, hit)}
                  className="mt-3 mb-1"
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
