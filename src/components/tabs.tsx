"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { shift } from "@/lib/motion";
import { useOptimisticLink } from "@/lib/use-optimistic-link";

/** Views of one page. The choice lives in the URL, and the underline travels. */
export function Tabs({
  label,
  current,
  items,
}: {
  label: string;
  /** The href of the view being shown. */
  current: string;
  items: { href: string; label: string }[];
}) {
  const [shown, go] = useOptimisticLink(current);
  return (
    <nav aria-label={label} className="flex gap-6 border-b border-ink/20">
      {items.map((item) => {
        const active = item.href === shown;
        return (
          <Link
            key={item.href}
            href={item.href}
            onNavigate={(e) => go(e, item.href)}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-11 items-center ${
              active ? "font-bold" : "text-quiet hover:text-ink"
            }`}
          >
            {item.label}
            {active && (
              <motion.span
                layoutId={`tab-${label}`}
                transition={shift}
                className="absolute inset-x-0 -bottom-px h-[3px] bg-ink"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
