"use client";

import { usePathname } from "next/navigation";
import type { NavItem } from "./nav-items";
import { NavList, type NavOrientation } from "./NavList";

/** Client part: reads the URL to mark the active link. Render inside <Suspense>. */
export function NavLinks({
  items,
  orientation,
  onNavigate,
}: {
  items: readonly NavItem[];
  orientation?: NavOrientation;
  onNavigate?: () => void;
}) {
  return (
    <NavList items={items} pathname={usePathname()} orientation={orientation} onNavigate={onNavigate} />
  );
}
