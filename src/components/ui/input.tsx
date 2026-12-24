import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldStyles =
  "w-full min-w-0 rounded-[4px] border border-quiet bg-surface px-3 text-base text-ink placeholder:text-quiet aria-invalid:border-red";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldStyles, "h-12", className)} {...props} />;
}
