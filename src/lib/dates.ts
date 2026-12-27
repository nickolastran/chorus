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

/** The next time a listing's "Sep 10" comes round, as YYYY-MM-DD. `when` may
 *  spell out the year, and then that wins. A show from the last few days is
 *  still this year's: it may be on tonight in a time zone behind the server. */
export function nextDay(
  day: string | undefined,
  from: string,
  when = "",
): string | null {
  const [, name, number] =
    day?.match(/^([A-Z][a-z]{2})[a-z]*\.? (\d{1,2})\b/) ?? [];
  const month = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(name) / 3 + 1;
  if (!name || month < 1 || month % 1) return null;
  const on = (year: number) =>
    `${year}-${String(month).padStart(2, "0")}-${number.padStart(2, "0")}`;
  const said = `${day} ${when}`.match(/\b20\d{2}\b/)?.[0];
  const year = Number(from.slice(0, 4));
  const age = (Date.parse(from) - Date.parse(on(year))) / 86_400_000;
  // In early January, last week's listings belong to last year.
  const guess = age > 7 ? year + 1 : age < -358 ? year - 1 : year;
  const date = on(said ? Number(said) : guess);
  return isDay(date) ? date : null;
}
