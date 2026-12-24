import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getEntryDetail } from "@/lib/queries";
import { STAR } from "@/lib/star";

export const alt = "A review on Chorus";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// A picture can't read the tokens in globals.css, so these repeat two of them.
const YELLOW = "#ffd84d";
const INK = "#161a18";

// Satori reads static TTFs only. These are cut from the @fontsource files.
const font = (name: string) =>
  readFile(join(process.cwd(), "assets", `${name}.ttf`));

/** The opening of a review, cut at a word. */
function opening(body: string, max = 120) {
  const text = body.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/[\s.,;:]*\s\S*$/, "")}…`;
}

const cut = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/** What a shared review link shows: the album, the rating and the first line,
 *  set in type. */
export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [entry, archivo, literata] = await Promise.all([
    getEntryDetail((await params).id),
    font("Archivo-ExpandedBold"),
    font("Literata-Regular"),
  ]);
  const title = cut(entry?.album_name ?? "Chorus", 80);
  const who = entry?.display_name || entry?.username;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: YELLOW,
        color: INK,
        fontFamily: "Archivo",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize:
              title.length <= 12
                ? 112
                : title.length <= 24
                  ? 80
                  : title.length <= 44
                    ? 64
                    : 52,
            lineHeight: 1,
            letterSpacing: "-0.025em",
          }}
        >
          {title}
        </div>
        {entry?.rating != null && (
          <svg
            width="250"
            height="50"
            viewBox="0 0 100 20"
            style={{ marginTop: 24 }}
          >
            {[0, 1, 2, 3, 4].map((i) => {
              const fill = Math.min(1, Math.max(0, Number(entry.rating) - i));
              return (
                <g key={i} transform={`translate(${i * 20} 0)`}>
                  <clipPath id={`c${i}`}>
                    <rect width={20 * fill} height="20" />
                  </clipPath>
                  <path d={STAR} fill="none" stroke={INK} strokeWidth="1.1" />
                  <path d={STAR} fill={INK} clipPath={`url(#c${i})`} />
                </g>
              );
            })}
          </svg>
        )}
      </div>
      {entry?.body && (
        <div style={{ fontFamily: "Literata", fontSize: 38, lineHeight: 1.4 }}>
          {opening(entry.body)}
        </div>
      )}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: `4px solid ${INK}`,
          paddingTop: 24,
          fontSize: 28,
        }}
      >
        <span>{who ? cut(who, 40) : ""}</span>
        <span>Chorus</span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Archivo", data: archivo, weight: 800 },
        { name: "Literata", data: literata, weight: 400 },
      ],
    },
  );
}
