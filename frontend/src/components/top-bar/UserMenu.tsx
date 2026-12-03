"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, ChevronDown, Globe, LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_LANGUAGE, LANGUAGES } from "@/lib/languages";
import { useMobileNav } from "./mobile-nav-state";
import { NOTIFICATIONS_HREF, PROFILE_HREF, type AppRole } from "./nav-items";

// Placeholder values until auth, i18n and notifications exist. Not real data.
const PLACEHOLDER_USER: Record<AppRole, { name: string; email: string; initials: string }> = {
  recruiter: { name: "Recruiter", email: "recruiter@example.com", initials: "RC" },
  employee: { name: "Employee", email: "employee@example.com", initials: "EM" },
};
const PLACEHOLDER_UNREAD = 4;

// The text size goes on the fallback: AvatarFallback sets its own text-sm.
function UserAvatar({
  initials,
  className,
  textClassName,
}: {
  initials: string;
  className?: string;
  textClassName?: string;
}) {
  return (
    <Avatar className={`after:hidden ${className ?? ""}`}>
      <AvatarFallback className={`bg-iris font-bold text-telus-purple ${textClassName ?? ""}`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

/** Avatar button in the top bar that opens profile, notifications, language and sign out. */
export function UserMenu({ role }: { role: AppRole }) {
  const user = PLACEHOLDER_USER[role];
  const unread = PLACEHOLDER_UNREAD;
  const profileHref = PROFILE_HREF[role];
  // Visual only: nothing reads the language yet.
  const [language, setLanguage] = useState<string>(DEFAULT_LANGUAGE);
  const mobileNav = useMobileNav();

  return (
    // Opening this menu closes the phone sidebar so both are never open at once.
    <DropdownMenu onOpenChange={(isOpen) => isOpen && mobileNav.setOpen(false)}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`User menu, ${unread} unread notifications`}
          className="h-11 gap-1.5 px-1 text-white hover:bg-white/10 hover:text-white data-[state=open]:bg-white/10 data-[state=open]:text-white"
        >
          <span className="relative">
            <UserAvatar initials={user.initials} className="size-9" textClassName="text-[13px]" />
            {unread > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-telus-green px-1 text-[11px] font-bold text-obsidian"
              >
                {unread}
              </span>
            )}
          </span>
          <ChevronDown aria-hidden="true" className="max-md:hidden" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} collisionPadding={12} className="w-72 rounded-2xl p-2">
        <DropdownMenuLabel className="mb-1 flex items-center gap-3 rounded-xl bg-telus-purple p-3 text-white">
          <UserAvatar initials={user.initials} className="size-11 ring-2 ring-white/70" textClassName="text-sm" />
          <span className="min-w-0">
            <span className="block truncate text-base font-bold">{user.name}</span>
            <span className="block truncate text-sm font-normal text-white/80">{user.email}</span>
          </span>
        </DropdownMenuLabel>

        {profileHref ? (
          <DropdownMenuItem asChild className="py-2.5 text-[15px] font-medium">
            <Link href={profileHref}>
              <User className="text-telus-purple" />
              Profile
            </Link>
          </DropdownMenuItem>
        ) : (
          // Recruiters have no profile screen in the canvas yet.
          <DropdownMenuItem className="py-2.5 text-[15px] font-medium">
            <User className="text-telus-purple" />
            Profile
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild className="py-2.5 text-[15px] font-medium">
          <Link href={NOTIFICATIONS_HREF[role]}>
            <Bell className="text-telus-purple" />
            Notifications
            {unread > 0 && (
              <span className="ml-auto rounded-full bg-telus-green px-1.5 text-xs font-bold text-obsidian">
                {unread}
              </span>
            )}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSub>
          {/* The built-in chevron also has ml-auto; reset it so the code sits next to it. */}
          <DropdownMenuSubTrigger className="py-2.5 text-[15px] font-medium [&>svg:last-child]:ml-0">
            <Globe className="text-telus-purple" />
            Language
            <span className="ml-auto text-xs text-muted-foreground uppercase">{language}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
              {LANGUAGES.map((l) => (
                <DropdownMenuRadioItem key={l.value} value={l.value}>
                  {l.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild variant="destructive" className="py-2.5 text-[15px] font-medium">
          <Link href="/sign-in">
            <LogOut />
            Logout
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
