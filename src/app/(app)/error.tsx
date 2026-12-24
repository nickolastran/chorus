"use client";

import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/status-page";

export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <StatusPage
      title="This page didn't load"
      detail="Something went wrong on our side. Trying again often fixes it."
    >
      <Button onClick={reset}>Try again</Button>
    </StatusPage>
  );
}
