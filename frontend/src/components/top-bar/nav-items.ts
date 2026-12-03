// App-access roles that get their own navigation. Not employee roles or
// assignment roles (see the glossary).
export type AppRole = "recruiter" | "employee";

export type NavItem = {
  href: string;
  label: string;
};

export const NAV_ITEMS: Record<AppRole, readonly NavItem[]> = {
  recruiter: [
    { href: "/overview", label: "Overview" },
    { href: "/bench", label: "Bench" },
    { href: "/requests", label: "Requests" },
    { href: "/holds", label: "Holds" },
    { href: "/notifications", label: "Notifications" },
  ],
  employee: [
    { href: "/home", label: "Home" },
    { href: "/roles", label: "Open roles" },
    { href: "/profile", label: "My profile" },
  ],
};

export const HOME_HREF: Record<AppRole, string> = {
  recruiter: "/overview",
  employee: "/home",
};

// Recruiters have no profile screen in the canvas yet.
export const PROFILE_HREF: Record<AppRole, string | null> = {
  recruiter: null,
  employee: "/profile",
};

// Employees have no inbox screen in the canvas; their notifications show on home.
export const NOTIFICATIONS_HREF: Record<AppRole, string> = {
  recruiter: "/notifications",
  employee: "/home",
};
