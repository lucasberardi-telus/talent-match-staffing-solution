# 0004 — UI components: shadcn/ui on Tailwind CSS

Status: accepted (2026-12-03, decided by the frontend developer; team review welcome). Verified: yes (frontend lint and build pass with it).

## Decision

- Use [shadcn/ui](https://ui.shadcn.com) for UI components, on its Radix base. Components are copied into `frontend/src/components/ui/` and owned by this repo, not imported from a package.
- Use Tailwind CSS v4 for styling. It is required by shadcn/ui.
- The TELUS Digital Design System tokens from the design canvas ([DESIGN.md](../DESIGN.md)) stay the source of truth for colour, radius and type. shadcn/ui's theme variables (`--primary`, `--background`, `--border` and the rest) map to those tokens, so components look like TELUS without editing each one.
- No CSS Modules for new code. Style with Tailwind utility classes.

## Why

The canvas has dense screens (bench table, filters, side panels, dialogs, menus) that need accessible interactive parts: dropdowns, dialogs, tabs, tooltips, comboboxes. Building those by hand is slow and easy to get wrong for keyboard and screen reader users. shadcn/ui gives tested Radix primitives as source code we can restyle, with no runtime library lock-in.

## Alternatives

- **Plain CSS Modules and hand-built components** (the state before this doc). No new dependencies, but every interactive part needs its own accessibility work.
- **A packaged library (MUI, Chakra, Mantine).** Faster start, but theming to TELUS fights the library's own look, and upgrades are outside our control.
- **shadcn/ui on Base UI instead of Radix.** Newer default in the shadcn CLI; Radix has more examples and wider use today. Revisit if Radix stalls.

## Consequences

- New dependencies: `tailwindcss`, `@tailwindcss/postcss`, `postcss`, `radix-ui`, `class-variance-authority`, `cn` (shadcn's class-name merger, in place of `clsx` + `tailwind-merge`), `lucide-react`, `tw-animate-css`, and `shadcn` as a dev dependency: the theme imports its `shadcn/tailwind.css` at build time, and keeping the CLI out of runtime dependencies keeps its transitive packages out of the production audit. Add more only as components need them.
- Components in `src/components/ui/` are our code: review changes to them like any other code. Re-running the shadcn CLI can overwrite local edits.
- Dark mode is possible later through the TELUS dark tokens; not wired yet.
- The TELUS font licence question in [DESIGN.md](../DESIGN.md) is unchanged.
