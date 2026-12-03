import Link from "next/link";
import type { NavItem } from "./nav-items";

export type NavOrientation = "horizontal" | "vertical";

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

const LIST_CLASS: Record<NavOrientation, string> = {
  horizontal: "ml-auto flex h-full w-max gap-2",
  vertical: "flex flex-col gap-1",
};

const ITEM_CLASS: Record<NavOrientation, string> = {
  horizontal: "flex",
  vertical: "",
};

// Desktop: underline that grows on hover, green when active.
// Mobile sidebar: full-width rows, green bar on the right when active (canvas mobile menu).
const LINK_CLASS: Record<NavOrientation, string> = {
  horizontal:
    "mx-2 flex items-center px-1 shadow-[inset_0_0_0_rgb(255_255_255/0)] transition-shadow duration-200 ease-out motion-reduce:transition-none text-[15px] font-medium whitespace-nowrap text-white hover:shadow-[inset_0_-3px_0_rgb(255_255_255/0.4)] aria-[current=page]:shadow-[inset_0_-3px_0_var(--td-telus-green)]",
  vertical:
    "flex min-h-[52px] items-center rounded-r-lg pr-3 pl-7 text-[17px] font-medium text-white transition-colors duration-200 motion-reduce:transition-none hover:bg-white/10 aria-[current=page]:bg-white/[0.12] aria-[current=page]:shadow-[inset_-4px_0_0_var(--td-telus-green)]",
};

/** Renders the links. With no pathname (prerender fallback) none is marked active. */
export function NavList({
  items,
  pathname = null,
  orientation = "horizontal",
  onNavigate,
}: {
  items: readonly NavItem[];
  pathname?: string | null;
  orientation?: NavOrientation;
  onNavigate?: () => void;
}) {
  return (
    <ul className={LIST_CLASS[orientation]}>
      {items.map((item) => (
        <li key={item.href} className={ITEM_CLASS[orientation]}>
          <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
            className={LINK_CLASS[orientation]}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
