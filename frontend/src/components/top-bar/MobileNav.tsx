"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavLinks } from "./NavLinks";
import { NavList } from "./NavList";
import { useMobileNav } from "./mobile-nav-state";
import type { NavItem } from "./nav-items";

const PANEL_ID = "mobile-nav";
// Matches Tailwind's md breakpoint, where the desktop nav takes over.
const DESKTOP_QUERY = "(min-width: 48rem)";

/**
 * Closes the sidebar whenever the route changes, however it changed (logo link,
 * browser back, a link outside the sidebar). Reads the URL: render inside <Suspense>.
 */
function CloseOnRouteChange({ onChange }: { onChange: () => void }) {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    onChange();
  }, [pathname, onChange]);

  return null;
}

/**
 * Phone-width navigation: a hamburger that turns into an X and slides a
 * sidebar in from the left, below the top bar. Hidden from md up.
 */
export function MobileNav({ items }: { items: readonly NavItem[] }) {
  const { open, setOpen } = useMobileNav();
  const close = () => setOpen(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const toggle = toggleRef.current;

    // Keyboard focus moves into the sidebar and cycles between the toggle and its links.
    panel?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !panel || !toggle) return;
      const focusable = [toggle, ...panel.querySelectorAll<HTMLElement>("a")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // Close if the window grows past the breakpoint while open.
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      document.body.style.overflow = previousOverflow;
      // Give focus back to the toggle if it was left inside the closing sidebar.
      if (panel?.contains(document.activeElement)) toggle?.focus();
    };
  }, [open, setOpen]);

  return (
    <div className="md:hidden" data-mobile-nav={open ? "open" : "closed"}>
      <Suspense>
        <CloseOnRouteChange onChange={() => setOpen(false)} />
      </Suspense>

      <Button
        ref={toggleRef}
        variant="ghost"
        size="icon-lg"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((o) => !o)}
        className="size-11 rounded-full text-white hover:bg-white/10 hover:text-white aria-expanded:bg-transparent aria-expanded:text-white aria-expanded:hover:bg-white/10"
      >
        {open ? <X aria-hidden="true" className="size-6" /> : <Menu aria-hidden="true" className="size-6" />}
      </Button>

      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-x-0 top-14 bottom-0 z-30 bg-black/40 transition-opacity duration-200 motion-reduce:transition-none ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <nav
        ref={panelRef}
        id={PANEL_ID}
        aria-label="Main"
        inert={!open}
        className={`fixed top-14 bottom-0 left-0 z-40 w-72 max-w-[85vw] overflow-y-auto bg-telus-purple py-4 pr-4 transition-transform duration-200 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0 shadow-[8px_0_24px_rgb(42_22_61/0.35)]" : "-translate-x-full"
        }`}
      >
        {/* usePathname() is runtime data under Cache Components, so it streams in. */}
        <Suspense fallback={<NavList items={items} orientation="vertical" onNavigate={close} />}>
          <NavLinks items={items} orientation="vertical" onNavigate={close} />
        </Suspense>
      </nav>
    </div>
  );
}
