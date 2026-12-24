"use client";

import { useRef } from "react";
import { useFirstView } from "@/lib/use-first-view";
import { cn } from "@/lib/utils";

/** A section heading. The rule under it draws in when you reach it. */
export function Heading({ className, ...props }: React.ComponentProps<"h2">) {
  const ref = useRef<HTMLHeadingElement>(null);
  useFirstView(ref);
  return (
    <h2 ref={ref} className={cn("type-heading rule", className)} {...props} />
  );
}
