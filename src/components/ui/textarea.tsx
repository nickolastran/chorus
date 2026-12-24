import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldStyles } from "./input";

/** Set in the reading face: whatever is typed here is a person talking. */
export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        fieldStyles,
        "min-h-28 py-3 font-voice text-voice",
        className,
      )}
      {...props}
    />
  );
}
