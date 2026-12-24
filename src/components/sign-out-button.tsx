"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="quiet"
      disabled={pending}
      onClick={() => startTransition(() => signOut())}
      className="text-quiet hover:text-ink"
    >
      Sign out
    </Button>
  );
}
