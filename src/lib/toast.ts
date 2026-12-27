/** A short message about something that just worked. Errors never go here:
 *  they belong next to the thing that failed. */
export interface Toast {
  id: number;
  text: string;
  link?: { label: string; href: string };
}

const NONE: Toast[] = [];
/** Older ones make way rather than pile up. */
const MOST = 3;

let toasts = NONE;
let last = 0;
const listeners = new Set<() => void>();

const set = (next: Toast[]) => {
  toasts = next;
  listeners.forEach((fn) => fn());
};

export const toast = (text: string, link?: Toast["link"]) =>
  set([...toasts, { id: ++last, text, link }].slice(-MOST));

export const dismiss = (id: number) => set(toasts.filter((t) => t.id !== id));

export const toastStore = {
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },
  read: () => toasts,
  readOnServer: () => NONE,
};
