"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutGrid,
  Newspaper,
  Search,
  UserRound,
} from "lucide-react";
import { motion } from "framer-motion";
import { shift } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Phone navigation. Replaces the links SiteNav has no room for below md. */
export function BottomBar({ username }: { username: string | null }) {
  const pathname = usePathname();
  const items = [
    { href: "/dashboard", label: "Discover", icon: LayoutGrid },
    { href: "/feed", label: "Feed", icon: Newspaper },
    { href: "/search", label: "Search", icon: Search },
    { href: "/concerts", label: "Concerts", icon: CalendarDays },
    username
      ? { href: `/u/${username}`, label: "Profile", icon: UserRound }
      : { href: "/login", label: "Log in", icon: UserRound },
  ];

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/20 bg-ground pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-0.5 text-sm font-stretch-condensed",
                  active ? "font-bold" : "text-quiet",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-bar"
                    transition={shift}
                    className="absolute inset-x-3 top-0 h-[3px] bg-ink"
                  />
                )}
                <Icon
                  className="h-5 w-5"
                  strokeWidth={active ? 2.5 : 1.75}
                  aria-hidden
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
