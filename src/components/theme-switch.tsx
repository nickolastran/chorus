"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/theme";

const OPTIONS = [
  ["", "Match my device"],
  ["light", "Light"],
  ["dark", "Dark"],
] as const;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
// Set while the page is still on its way to it, so the choice shows at once.
let next: string | undefined;
const current = () => next ?? document.documentElement.dataset.theme ?? "";
const announce = () => listeners.forEach((fn) => fn());

const apply = (value: string) => {
  if (value) document.documentElement.dataset.theme = value;
  else delete document.documentElement.dataset.theme;
  try {
    if (value) localStorage.setItem(THEME_KEY, value);
    else localStorage.removeItem(THEME_KEY);
  } catch {
    // Storage refused: the choice lasts until the page is reloaded.
  }
  next = undefined;
  announce();
};

/** The new theme comes down over the page like a blind, where the browser can. */
const choose = (value: string) => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) return apply(value);
  next = value;
  announce();
  // `ready` rejects when a second choice cuts the first one short. That's fine.
  document.startViewTransition(() => apply(value)).ready.catch(() => {});
};

/** Overrides the system theme on this device. The attribute is the state; the
 *  copy in localStorage is put back by the script in the root layout. */
export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, current, () => "");

  return (
    <fieldset>
      <legend className="mb-2 font-semibold">Theme</legend>
      <div className="flex flex-wrap gap-x-8">
        {OPTIONS.map(([value, label]) => (
          <label
            key={label}
            className="flex min-h-11 cursor-pointer items-center gap-3"
          >
            <input
              type="radio"
              name="theme"
              checked={theme === value}
              onChange={() => choose(value)}
              className="h-5 w-5 accent-ink"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
