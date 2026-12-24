"use client";

import { AnimatePresence, motion } from "framer-motion";
import { roll } from "@/lib/motion";

/** A number whose digits roll when it changes. Only the digits that differ
 *  move, and they roll the way the value went. */
export function RollingNumber({
  value,
  text,
}: {
  value: number;
  text?: string;
}) {
  const shown = text ?? String(value);
  return (
    <span className="inline-flex">
      <span className="sr-only">{shown}</span>
      {shown.split("").map((char, i) => (
        <span
          // Counted from the right, so 9 to 10 keeps its units column.
          key={shown.length - i}
          aria-hidden
          className="relative inline-block overflow-hidden"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={char}
              className="inline-block"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={roll}
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
