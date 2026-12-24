import { BottomBar } from "@/components/bottom-bar";
import { SiteNav } from "@/components/site-nav";
import { getSession } from "@/lib/session";

/** Shared shell for the whole product. Deliberately does NOT gate on auth:
 *  album, artist, review and profile pages must stay readable when signed
 *  out, or "shareable link" means nothing. src/proxy.ts gates the private
 *  routes (/feed, /settings). */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getSession();

  return (
    <div className="min-h-dvh">
      {/* Pages stream in behind loading.tsx, and swapping them in takes script.
          Without it, show what arrived and drop the skeleton. In the theme
          layer because the earliest layer wins between !important rules. */}
      <noscript>
        <style>{`@layer theme{div[hidden][id^=S]{display:block!important;padding:1.25rem 1rem 7rem!important}main [role=status]{display:none!important}.min-h-dvh{min-height:0!important}main{padding:0!important}}`}</style>
      </noscript>
      <SiteNav profile={profile} />
      <main className="mx-auto max-w-330 px-4 pt-5 pb-28 sm:px-6 md:pt-10 md:pb-20">
        {children}
      </main>
      <BottomBar username={profile?.username ?? null} />
    </div>
  );
}
