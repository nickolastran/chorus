import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { SearchBox } from "@/components/search-box";
import { SignOutButton } from "@/components/sign-out-button";
import { Button } from "@/components/ui/button";
import { Profile } from "@/types";

/** Below md, search and the links move to BottomBar. */
export function SiteNav({ profile }: { profile: Profile | null }) {
  return (
    <header className="border-b border-ink/20 bg-ground md:sticky md:top-0 md:z-40">
      <div className="mx-auto flex h-14 max-w-330 items-center gap-6 px-4 sm:px-6 md:h-16">
        <Link
          href={profile ? "/dashboard" : "/"}
          className="flex min-h-11 items-center"
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          <NavLink href="/dashboard">Discover</NavLink>
          <NavLink href="/feed">Feed</NavLink>
          <NavLink href="/concerts">Concerts</NavLink>
          {/* Signed out, two more buttons leave no room for the box. */}
          {!profile && (
            <span className="lg:hidden">
              <NavLink href="/search">Search</NavLink>
            </span>
          )}
        </nav>

        <SearchBox
          className={`ml-auto hidden w-full max-w-80 lg:block ${profile ? "md:block" : ""}`}
        />

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          {profile ? (
            <>
              <Link
                href={`/u/${profile.username}`}
                className="hidden min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline md:flex"
              >
                <Avatar
                  url={profile.avatar_url}
                  name={profile.username}
                  size={32}
                />
                <span className="hidden lg:block">
                  {profile.display_name || profile.username}
                </span>
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Button
                asChild
                variant="quiet"
                className="hidden no-underline hover:underline md:flex"
              >
                <Link href="/login">Log in</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="px-4 max-[359px]:hidden"
              >
                <Link href="/signup">Create an account</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
