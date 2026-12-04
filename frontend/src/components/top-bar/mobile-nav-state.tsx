"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type MobileNavState = {
  open: boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
};

const MobileNavContext = createContext<MobileNavState | null>(null);

/**
 * Holds whether the phone sidebar is open, so other top bar parts (the user
 * menu) can close it. Wraps the top bar only.
 */
export function MobileNavProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <MobileNavContext.Provider value={{ open, setOpen }}>{children}</MobileNavContext.Provider>;
}

export function useMobileNav(): MobileNavState {
  const state = useContext(MobileNavContext);
  if (!state) throw new Error("useMobileNav must be used inside <MobileNavProvider>");
  return state;
}
