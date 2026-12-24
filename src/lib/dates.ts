// A listening date is a calendar day ("2026-12-01"), not a moment. Handing one
// to `new Date()` reads it as midnight UTC, which is still the day before in
// the Americas: that is how December entries ended up filed under November.
// Everything below keeps days as days, by doing all the formatting in UTC.

const LOCALE = "en-US";

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString(LOCALE, {
    ...options,
    timeZone: "UTC",
  });

/** "Dec 1, 2026" */
export const formatDay = (date: string) =>
  format(date, { month: "short", day: "numeric", year: "numeric" });

/** "Tuesday" */
export const weekday = (date: string) => format(date, { weekday: "long" });

/** The day of the month, 1 to 31. */
export const dayNumber = (date: string) => Number(date.slice(8, 10));

/** "December 2026", from a day or from "2026-12". */
export const formatMonth = (month: string) =>
  format(`${month.slice(0, 7)}-01`, { month: "long", year: "numeric" });

/** Spotify knows some releases only to the year or month: "1974", "1974-03". */
export const formatRelease = (date: string) =>
  date.length === 4
    ? date
    : date.length === 7
      ? formatMonth(date)
      : formatDay(date);

/** Today as YYYY-MM-DD where the code is running. Call it in the browser to
 *  get the listener's own day; the server's idea of today is only a fallback. */
export function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** True for a day that exists: rejects "2026-02-31" as well as nonsense. */
export function isDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** "3 days ago". For moments such as a comment's timestamp, where a relative
 *  answer is the same in every time zone. */
export function timeAgo(timestamp: string): string {
  const seconds = (Date.now() - Date.parse(timestamp)) / 1000;
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [31_536_000, "year"],
    [2_592_000, "month"],
    [604_800, "week"],
    [86_400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [size, unit] of steps) {
    if (seconds >= size) {
      return new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" }).format(
        -Math.floor(seconds / size),
        unit,
      );
    }
  }
  return "just now";
}
