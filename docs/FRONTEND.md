# Frontend

Next.js App Router, TypeScript, `src/app`. No UI library or Tailwind yet. Adding one needs a design doc.

- API address: `NEXT_PUBLIC_API_URL`. Never hardcode it.
- Server components by default. Use client components only where needed.
- Keep API calls in one small module, not scattered in components.
- Gate: `npm run lint` and `npm run build` must pass.

Look and feel: [DESIGN.md](DESIGN.md).
