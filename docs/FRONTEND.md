# Frontend

Next.js App Router, TypeScript, `src/app`. UI components: shadcn/ui on Tailwind CSS v4 ([decision](design-docs/0004-ui-components-shadcn.md)).

- Styling: Tailwind utility classes. No CSS Modules or hand-written component CSS.
- Theme: TELUS tokens in `src/styles/tokens.css`; `src/app/globals.css` maps shadcn/ui's theme variables to them and exposes the TELUS palette as Tailwind colours (`bg-telus-purple`, `text-forest`). Change the look there, not inside components.
- shadcn/ui components live in `src/components/ui/`. Add one with `pnpm dlx shadcn@latest add <name>` from `frontend/`. They are our code: review edits, and know that re-adding a component overwrites local changes.
- App components live in `src/components/<name>/`.
- Routes: `(recruiter)` and `(employee)` route groups, each with a layout that renders the top bar for that app-access role. The screen-to-route map is in [DESIGN.md](DESIGN.md#screens).
- Cache Components is on: hooks that read the URL (`usePathname`, `useSearchParams`) and awaited `params` must render inside `<Suspense>`, or the build fails.
- Run `pnpm run build` only with `pnpm run dev` stopped: both write `.next` and the build breaks the running dev server's styles.
- API address: `NEXT_PUBLIC_API_URL`. Never hardcode it.
- Server components by default. Use client components only where needed.
- Keep API calls in one small module, not scattered in components.
- Gate: `pnpm run lint` and `pnpm run build` must pass.

Look and feel: [DESIGN.md](DESIGN.md).
