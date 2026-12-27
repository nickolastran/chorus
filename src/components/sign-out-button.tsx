"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions";
import { toast } from "@/lib/toast";

export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="quiet"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await signOut();
          toast("Signed out");
          router.push("/login");
          router.refresh();
        })
      }
      className="text-quiet hover:text-ink"
    >
      Sign out
    </Button>
  );
}
