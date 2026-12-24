"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { shift } from "@/lib/motion";

export function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-11 items-center decoration-2 underline-offset-8 ${
        active ? "font-bold" : "hover:underline"
      }`}
    >
      {children}
      {active && (
        <motion.span
          layoutId="nav"
          transition={shift}
          className="absolute inset-x-0 bottom-1.5 h-[3px] bg-ink"
        />
      )}
    </Link>
  );
}
