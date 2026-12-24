/** The mark is a C with one line standing in its opening: your rating, joining
 *  everyone else's. One colour here, because yellow is spent elsewhere on
 *  every screen; the icons in src/app carry the yellow line. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight font-stretch-expanded">
      <svg viewBox="0 0 32 32" aria-hidden className="h-6 w-6 fill-current">
        <path d="M21 3H7a5 5 0 0 0-5 5v16a5 5 0 0 0 5 5h14v-7.5H9.5v-11H21z" />
        <path d="M24.5 3h5v26h-5z" />
      </svg>
      Chorus
    </span>
  );
}
