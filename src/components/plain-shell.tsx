import Link from "next/link";
import { Logo } from "@/components/logo";

/** The logo and nothing else: for pages with no session to show. */
export function PlainShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-ink/20">
        <div className="mx-auto flex h-14 max-w-330 items-center px-4 sm:px-6 md:h-16">
          <Link href="/" className="flex min-h-11 items-center">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-330 px-4 pt-6 pb-16 sm:px-6 md:pt-12">
        {children}
      </main>
    </>
  );
}
