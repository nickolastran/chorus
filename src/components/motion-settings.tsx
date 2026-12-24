"use client";

import { MotionConfig } from "framer-motion";

/** With prefers-reduced-motion, framer-motion drops movement and keeps fades. */
export function MotionSettings({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
