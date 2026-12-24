// Original sleeve art, drawn from an album's index. Flat shapes only.

const PALETTES = [
  ["#20372f", "#e8b64c", "#f2ead8"],
  ["#c8452d", "#f0d9b5", "#22252b"],
  ["#2d4a7c", "#f3f1ea", "#e57b3a"],
  ["#e9e4d4", "#1d1d1b", "#d43d2a"],
  ["#6d8f7a", "#17211c", "#f6d55c"],
  ["#b9c7cf", "#26343c", "#d9583b"],
  ["#3b2531", "#e7a6a1", "#f5efe6"],
  ["#d8a03d", "#243b53", "#f7f3e8"],
];

const DRAW: ((a: string, b: string) => string)[] = [
  // Stacked bars
  (a, b) =>
    [0, 1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<rect x="40" y="${50 + i * 52}" width="${320 - i * 46}" height="30" fill="${i === 3 ? b : a}"/>`,
      )
      .join(""),
  // Quarter circles
  (a, b) =>
    `<path d="M0 0h200a200 200 0 0 1-200 200z" fill="${a}"/><path d="M400 400H200a200 200 0 0 1 200-200z" fill="${b}"/><path d="M200 200h200A200 200 0 0 1 200 400z" fill="${a}"/>`,
  // Horizon
  (a, b) =>
    `<rect y="250" width="400" height="150" fill="${a}"/><circle cx="275" cy="180" r="52" fill="${b}"/>`,
  // Steps
  (a, b) =>
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<rect x="${i * 80}" y="${320 - i * 70}" width="80" height="${80 + i * 70}" fill="${i === 4 ? b : a}"/>`,
      )
      .join(""),
  // Offset squares
  (a, b) =>
    `<rect x="60" y="60" width="200" height="200" fill="${a}"/><rect x="140" y="140" width="200" height="200" fill="${b}"/>`,
  // Dot grid with one out of line
  (a, b) =>
    Array.from({ length: 25 }, (_, i) => {
      const odd = i === 13;
      return `<circle cx="${64 + (i % 5) * 68}" cy="${64 + Math.floor(i / 5) * 68 + (odd ? 22 : 0)}" r="20" fill="${odd ? b : a}"/>`;
    }).join(""),
  // Peaks
  (a, b) =>
    `<path d="M0 400 140 130 280 400z" fill="${a}"/><path d="M150 400 280 210 400 400z" fill="${b}"/>`,
  // Split field
  (a, b) =>
    `<path d="M0 0h400L0 400z" fill="${a}"/><rect x="250" y="250" width="90" height="90" fill="${b}"/>`,
];

export function sleeveSvg(index: number): string {
  const [ground, a, b] =
    PALETTES[(index * 5 + Math.floor(index / 8)) % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="640" height="640"><rect width="400" height="400" fill="${ground}"/>${DRAW[index % DRAW.length](a, b)}</svg>`;
}
