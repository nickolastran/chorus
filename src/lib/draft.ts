import { useCallback, useMemo, useSyncExternalStore } from "react";

/** An unsaved rating or review, kept in the browser so a refresh, or a trip
 *  through the login page, doesn't lose it. */
export interface Draft {
  rating?: number | null;
  body?: string;
  listened_on?: string;
}

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
// Private windows can refuse localStorage. The draft then lasts for the visit.
const memory = new Map<string, string>();
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
};

export function useDraft(albumId: string) {
  const key = `chorus-draft-${albumId}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const draft = useMemo<Draft | null>(() => {
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [raw]);

  const setDraft = useCallback(
    (next: Draft | null) => {
      try {
        if (next) localStorage.setItem(key, JSON.stringify(next));
        else localStorage.removeItem(key);
      } catch {
        if (next) memory.set(key, JSON.stringify(next));
        else memory.delete(key);
      }
      listeners.forEach((fn) => fn());
    },
    [key],
  );
  return [draft, setDraft] as const;
}
