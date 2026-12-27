import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      ["Discover", "/dashboard"],
      ["Charts", "/charts"],
      ["Events", "/events"],
      ["Search", "/search"],
    ],
  },
  {
    title: "Account",
    links: [
      ["Create an account", "/signup"],
      ["Log in", "/login"],
    ],
  },
  {
    title: "Project",
    links: [["GitHub", "https://github.com/nickolastran/chorus"]],
  },
];

export function Footer() {
  return (
    <footer className="bg-surface pb-24 md:pb-10">
      <div className="mx-auto max-w-330 px-4 pt-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-quiet">{title}</h2>
              <ul>
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/20 pt-6">
          <Logo />
          <p className="text-sm text-quiet">
            © {new Date().getFullYear()} Nickolas Tran. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
