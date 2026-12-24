import type { NextConfig } from "next";

const fixtures =
  process.env.NODE_ENV !== "production" && process.env.CHORUS_FIXTURES === "1";

const nextConfig: NextConfig = {
  // A second build folder lets a fixture server run beside the normal one.
  distDir: fixtures ? ".next-fixtures" : ".next",
  // The browser client needs to know too, and only sees public variables.
  env: { NEXT_PUBLIC_CHORUS_FIXTURES: fixtures ? "1" : "" },
  images: {
    // Fixture sleeves are SVGs, which the optimizer refuses.
    unoptimized: fixtures,
    remotePatterns: [
      { protocol: "https", hostname: "i.scdn.co" }, // Spotify album art
    ],
  },
};

export default nextConfig;
