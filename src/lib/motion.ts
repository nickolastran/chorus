import type { Transition } from "framer-motion";

// Every duration and spring in the app. Exits are quicker than entrances, and
// springs are used where an object has weight, because they can be interrupted.

const out = [0.2, 0, 0, 1] as const;

/** Things arriving: a panel opening, a message appearing. */
export const enter: Transition = { duration: 0.2, ease: out };
/** Things leaving. */
export const exit: Transition = { duration: 0.12, ease: [0.4, 0, 1, 1] };
/** Your line falling into its column. Lands with one small bounce. */
export const drop: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 26,
  mass: 0.9,
};
/** Your line following the pointer from column to column while held. */
export const follow: Transition = {
  type: "spring",
  stiffness: 900,
  damping: 60,
};
/** Neighbours moving aside in a list or on a shelf. */
export const shift: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 38,
};
/** Digits rolling to a new value. */
export const roll: Transition = { type: "spring", stiffness: 300, damping: 32 };
