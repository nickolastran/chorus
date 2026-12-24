"use client";

import { PlainShell } from "@/components/plain-shell";
import AppError from "./(app)/error";

export default function RootError(
  props: React.ComponentProps<typeof AppError>,
) {
  return (
    <PlainShell>
      <AppError {...props} />
    </PlainShell>
  );
}
