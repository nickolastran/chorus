/** Development-only sample data: `CHORUS_FIXTURES=1 npm run dev`.
 *  Always false in production. Where a branch imports fixture data, repeat the
 *  NODE_ENV check inline: the bundler can only drop what it can see is dead. */
export const FIXTURES =
  process.env.NODE_ENV !== "production" && process.env.CHORUS_FIXTURES === "1";

/** Cookie holding the signed-in fixture profile id. */
export const FIXTURE_USER_COOKIE = "chorus-fixture-user";
/** Set to 1 to make every write fail, for checking rollbacks. */
export const FIXTURE_FAIL_COOKIE = "chorus-fixture-fail";
/** Who you become when you log in with fixtures on. */
export const FIXTURE_ME = "u-mara";
