/** Ratings per half step: index 0 is half a star, index 9 is five. */
export type Counts = number[];

export const stepOf = (rating: number) => Math.round(rating * 2) - 1;

export function countRatings(ratings: (number | null)[]): Counts {
  const counts: Counts = Array(10).fill(0);
  for (const r of ratings) if (r != null) counts[stepOf(Number(r))]++;
  return counts;
}

export function summarise(counts: Counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  const sum = counts.reduce((a, n, i) => a + (n * (i + 1)) / 2, 0);
  const most = Math.max(...counts);
  const modes = counts.flatMap((n, i) => (n === most ? [(i + 1) / 2] : []));
  return {
    total,
    average: total ? sum / total : null,
    // Only worth saying when one answer really is the commonest.
    mode: total >= 3 && most >= 2 && modes.length === 1 ? modes[0] : null,
  };
}

/** What the drawing says, in words. */
export function describe(counts: Counts): string {
  const { total, average, mode } = summarise(counts);
  if (average == null) return "No ratings yet";
  if (total === 1) return `One rating so far: ${average}`;
  return `Average ${average.toFixed(1)} from ${total} ratings${mode ? `, most gave ${mode}` : ""}`;
}
