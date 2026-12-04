import Link from "next/link";
import { Suspense } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { MobileNav } from "./MobileNav";
import { MobileNavProvider } from "./mobile-nav-state";
import { NavLinks } from "./NavLinks";
import { NavList } from "./NavList";
import { UserMenu } from "./UserMenu";
import { HOME_HREF, NAV_ITEMS, type AppRole } from "./nav-items";

/**
 * Desktop (md and up): logo, links on the right, separator, user menu.
 * Phone: user menu on the left, logo centred, hamburger on the right.
 */
export function TopBar({ role }: { role: AppRole }) {
  const items = NAV_ITEMS[role];

  return (
    <header className="relative z-10 bg-telus-purple text-white shadow-[0_4px_12px_rgb(42_22_61/0.35)] has-[[data-mobile-nav=open]]:shadow-none">
      <MobileNavProvider>
        <div className="relative mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 md:px-6">
          <Link
            href={HOME_HREF[role]}
            className="flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-tight whitespace-nowrap text-white max-md:absolute max-md:left-1/2 max-md:-translate-x-1/2"
          >
            <BrandMark size={32} />
            <span>Talent Match</span>
          </Link>

          <nav aria-label="Main" className="hidden min-w-0 flex-1 self-stretch overflow-x-auto md:block">
            {/* usePathname() is runtime data under Cache Components, so it streams in. */}
            <Suspense fallback={<NavList items={items} />}>
              <NavLinks items={items} />
            </Suspense>
          </nav>
          <div aria-hidden="true" className="hidden h-7 w-px shrink-0 bg-white/30 md:block" />

          <div className="max-md:order-first">
            <UserMenu role={role} />
          </div>

          <div className="ml-auto md:hidden">
            <MobileNav items={items} />
          </div>
        </div>
      </MobileNavProvider>
    </header>
  );
}
