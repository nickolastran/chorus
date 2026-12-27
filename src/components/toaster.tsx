"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { enter, exit, shift } from "@/lib/motion";
import { dismiss, toastStore, type Toast } from "@/lib/toast";

const SHOWN_FOR = 5000;

/** Where toasts appear: bottom left, or above the tab bar on a phone. Lives in
 *  the root layout, so a message survives moving to the next page. */
export function Toaster() {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.read,
    toastStore.readOnServer,
  );
  return (
    <div
      role="status"
      aria-label="Messages"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-start gap-2 sm:inset-x-6 md:bottom-6"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <Message key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Message({
  toast,
  ref,
}: {
  toast: Toast;
  ref?: React.Ref<HTMLDivElement>;
}) {
  // Nobody should have to race a message they are reading or reaching for.
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => dismiss(toast.id), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [held, toast.id]);

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1, transition: { ...shift, opacity: enter } }}
      exit={{ y: 8, opacity: 0, transition: exit }}
      transition={shift}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="pointer-events-auto flex w-full items-center gap-3 rounded-[4px] bg-ink pl-4 text-ground sm:w-auto sm:max-w-md"
    >
      <p className="min-w-0 flex-1 py-3 font-semibold wrap-anywhere">
        {toast.text}
      </p>
      {toast.link && (
        <Link
          href={toast.link.href}
          onClick={() => dismiss(toast.id)}
          className="flex min-h-11 shrink-0 items-center underline underline-offset-4 focus-visible:-outline-offset-4 focus-visible:outline-ground"
        >
          {toast.link.label}
        </Link>
      )}
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => dismiss(toast.id)}
        className="flex h-11 w-11 shrink-0 items-center justify-center focus-visible:-outline-offset-4 focus-visible:outline-ground"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
    </motion.div>
  );
}
