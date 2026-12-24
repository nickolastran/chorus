import { SpotifyTrack } from "@/types";

const length = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Every track, set like the back of a sleeve: number, title, running time. */
export function Tracklist({ tracks }: { tracks: SpotifyTrack[] }) {
  return (
    <>
      <h2 id="tracks" className="type-heading">
        Tracks
      </h2>
      <ol className="mt-6 border-b border-ink/20">
        {tracks.map((t, i) => (
          <li
            key={t.id}
            className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] gap-x-2 border-t border-ink/20 py-1.5 font-medium font-stretch-semi-condensed"
          >
            <span className="text-quiet">{i + 1}</span>
            <span className="wrap-anywhere">{t.name}</span>
            {t.duration_ms != null && (
              <span className="text-quiet">{length(t.duration_ms)}</span>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
