import Image from "next/image";

/** Attribution for Spotify's catalogue data: their own logo file, unaltered,
 *  and a link to the item. The logo may not go below 70px wide. */
export function SpotifyLink({
  type,
  id,
}: {
  type: "album" | "artist";
  id: string;
}) {
  const logo = { width: 3432, height: 940, className: "h-auto w-24" };
  return (
    <a
      href={`https://open.spotify.com/${type}/${id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-4"
    >
      <span className="theme-light-only">
        <Image src="/spotify/logo-black.png" alt="Spotify" {...logo} />
      </span>
      <span className="theme-dark-only">
        <Image src="/spotify/logo-white.png" alt="Spotify" {...logo} />
      </span>
      <span className="font-semibold underline underline-offset-4">
        Open Spotify
      </span>
    </a>
  );
}
