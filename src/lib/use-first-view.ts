"use client";

import { useEffect, type RefObject } from "react";

/** Holds an element's entrance until it is first scrolled to, by setting
 *  `data-wait` on it (see "Entrances" in globals.css). Nothing is hidden until
 *  this runs, so a page without JavaScript simply shows everything. */
export function useFirstView(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    // Already on screen: its entrance is playing or has played.
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.wait = "";
    const watcher = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        delete el.dataset.wait;
        watcher.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    watcher.observe(el);
    return () => {
      delete el.dataset.wait;
      watcher.disconnect();
    };
  }, [ref]);
}
