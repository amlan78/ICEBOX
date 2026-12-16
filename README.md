# ICEBOX

Northern Minnesota tourism, adventure and local business marketplace. **Discover the North. Experience the Adventure.**

This is Phase 1: the public website and marketplace foundation. See [docs/PHASE1_PLAN.md](docs/PHASE1_PLAN.md).

## Run locally

```bash
npm install
npm run dev
```

With no environment variables the site runs in **preview mode**: every business and listing is a labelled sample, and sign-up and business registration show what would happen without saving anything.

## Connect Supabase

1. Create a Supabase project.
2. Run `supabase/migrations/*.sql`, then `supabase/seed.sql` (destinations and categories only, no businesses).
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.

## Scripts

- `npm run dev` start the dev server
- `npm run build` type-check and build to `dist/`
- `npm run lint` lint with oxlint

## Content rules

Sample businesses and listings in `src/lib/seed.ts` are placeholders and must never be presented as real. Replace them with verified businesses before launch.
