import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/literata";
import "./globals.css";
import { MotionSettings } from "@/components/motion-settings";
import { Toaster } from "@/components/toaster";
import { applyTheme } from "@/lib/theme";

export const metadata: Metadata = {
  // Share images need full addresses, so set this wherever the site is hosted.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: "Chorus",
  description:
    "Keep a diary of the albums you hear, rate them and write reviews.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The script below may add data-theme before React arrives.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
      </head>
      <body>
        <MotionSettings>
          {children}
          <Toaster />
        </MotionSettings>
      </body>
    </html>
  );
}
