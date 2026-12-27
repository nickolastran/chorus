/** Where charts can be seen for, home first and then by name. */
const CODES =
  "us ar au at be br ca cl co dk fi fr de gr hk in id ie il it jp my mx nl nz ng no pe ph pl pt sg za kr es se ch tw th tr ae gb vn".split(
    " ",
  );

const names = new Intl.DisplayNames("en", { type: "region" });

export const HOME = "us";
export const countryName = (code: string) =>
  code === "hk" ? "Hong Kong" : (names.of(code.toUpperCase()) ?? code);
/** "the United States", for the middle of a sentence. */
export const inCountry = (code: string) =>
  (["us", "gb", "nl", "ae", "ph"].includes(code) ? "the " : "") +
  countryName(code);

export const COUNTRIES = CODES.map((code) => ({
  code,
  name: countryName(code),
})).sort(
  (a, b) =>
    Number(b.code === HOME) - Number(a.code === HOME) ||
    a.name.localeCompare(b.name, "en"),
);

/** The country comes from the URL, so anything unknown means home. */
export const asCountry = (code?: string) =>
  CODES.includes(code ?? "") ? (code as string) : HOME;
