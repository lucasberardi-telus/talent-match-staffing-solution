// Shared classes for the sign-in and register screens.

/** Full-width purple pill, the main action on auth screens. */
export const primaryPill =
  "h-[52px] w-full gap-3 rounded-full bg-telus-purple px-6 text-base font-bold text-white hover:bg-telus-purple/90";

/** Full-width outlined pill, the secondary action on auth screens. */
export const secondaryPill =
  "h-[52px] w-full gap-3 rounded-full border-[var(--td-galena)] bg-transparent px-6 text-base font-bold text-telus-purple hover:bg-iris hover:text-telus-purple";

// md:text-base overrides the shadcn Input default (md:text-sm).
export const inputClass = "h-11 rounded-lg bg-white px-3 text-base md:text-base";

export const textLink = "font-bold text-forest underline hover:text-[var(--fg-link-hover)]";
