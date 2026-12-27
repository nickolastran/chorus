"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { USERNAME, USERNAME_RULE } from "@/lib/username";

/** Long enough that it asks about names and not about letters. */
const PAUSE = 300;

/** A username, with the answer to "is it taken?" while you type. */
export function UsernameField({
  current,
  error,
}: {
  current: string;
  /** What saving said, until they type again. */
  error?: string;
}) {
  const [name, setName] = useState(current);
  const [answer, setAnswer] = useState<{ name: string; free: boolean }>();
  // The complaint that has been answered by typing.
  const [answered, setAnswered] = useState<string>();

  const valid = USERNAME.test(name);
  useEffect(() => {
    if (!valid || name === current) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/username?name=${name}`, {
          signal: request.signal,
        });
        if (res.ok) setAnswer({ name, free: (await res.json()).free });
      } catch {
        // No answer is fine: saving checks again.
      }
    }, PAUSE);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [name, valid, current]);

  const known = answer?.name === name ? answer.free : undefined;
  const problem =
    error && error !== answered
      ? error
      : name && !valid && name !== current
        ? USERNAME_RULE
        : known === false
          ? "Someone already has that username."
          : undefined;

  return (
    <div>
      <label htmlFor="username" className="mb-2 block font-semibold">
        Username
      </label>
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-quiet"
        >
          @
        </span>
        <Input
          id="username"
          name="username"
          required
          maxLength={24}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="username"
          value={name}
          onChange={(e) => {
            setName(e.target.value.toLowerCase().replace(/\s/g, "_"));
            setAnswered(error);
          }}
          aria-invalid={Boolean(problem)}
          aria-describedby="username-note"
          className="pl-8"
        />
      </div>
      <p
        id="username-note"
        role="status"
        className={`mt-2 text-sm ${problem ? "text-red" : "text-quiet"}`}
      >
        {problem ??
          (known ? (
            <span className="flex items-center gap-1 font-semibold text-ink">
              <Check className="h-4 w-4" aria-hidden />
              {name} is yours if you want it
            </span>
          ) : (
            `Your page is /u/${name || "…"}`
          ))}
      </p>
    </div>
  );
}
