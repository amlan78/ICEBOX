# ICEBOX

Northern Minnesota tourism, adventure and local business marketplace. **Discover the North. Experience the Adventure.**

This is Phase 1: the public website and marketplace foundation. See [docs/PHASE1_PLAN.md](docs/PHASE1_PLAN.md).

## Run locally

```bash
npm install
npm run dev
```

With no environment variables the site runs in **preview mode**: every business and listing is a labelled sample, and sign-up and business registration show what would happen without saving anything.

## Supabase

The live project is `icebox` (ref `ntttvhccnwauvduxfpjc`, us-east-2, free plan). Both migrations in `supabase/migrations` and `supabase/seed.sql` are applied, and Supabase's security advisor reports no issues.

`.env.production` holds the project URL and publishable key, so `npm run build` talks to Supabase. `npm run dev` and `npm run build:preview` run in preview mode on sample data unless you add a `.env.local`.

Make yourself an admin after signing up (SQL editor):

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com';
```

## Scripts

- `npm run dev` start the dev server
- `npm run build` type-check and build to `dist/`
- `npm run lint` lint with oxlint

## Content rules

Sample businesses and listings in `src/lib/seed.ts` are placeholders and must never be presented as real. Replace them with verified businesses before launch.
