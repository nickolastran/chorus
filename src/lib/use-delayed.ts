import { useEffect, useMemo, useRef } from "react";

/** How long "Undo" stays on offer. The delete itself happens afterwards. */
export const UNDO_WINDOW = 6000;

/** One job that runs after a pause unless it is cancelled or replaced. Leaving
 *  the page runs it straight away, so nothing the listener did is lost. */
export function useDelayed() {
  const job = useRef<{
    timer: ReturnType<typeof setTimeout>;
    run: () => void;
  } | null>(null);

  const controls = useMemo(() => {
    const cancel = () => {
      if (job.current) clearTimeout(job.current.timer);
      job.current = null;
    };
    const flush = () => {
      const run = job.current?.run;
      cancel();
      run?.();
    };
    const start = (run: () => void, wait: number) => {
      cancel();
      job.current = { timer: setTimeout(flush, wait), run };
    };
    return { start, cancel, flush };
  }, []);

  useEffect(() => controls.flush, [controls]);
  return controls;
}
