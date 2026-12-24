"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/client";

/** Google makes the account if there isn't one, so login and signup share it. */
export function GoogleButton({ next }: { next: string }) {
  const [error, setError] = useState<string | null>(null);

  const onClick = async () => {
    setError(null);
    const back = new URL("/auth/callback", window.location.origin);
    back.searchParams.set("next", next);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: back.toString() },
    });
    if (error) setError(error.message);
  };

  return (
    <div className="mt-3">
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        className="w-full"
      >
        <FcGoogle className="h-5 w-5" aria-hidden />
        Continue with Google
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-red">
          {error}
        </p>
      )}
    </div>
  );
}
