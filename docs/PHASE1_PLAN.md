# ICEBOX Phase 1 plan: website and marketplace foundation

Source: ICEBOX SRS v1.0 and the updated product requirements (Dec 2026).

## Scope

Phase 1 ships the public site and the data foundation everything else builds on.

| In Phase 1 | Later |
|---|---|
| Homepage with seasonal content | Stripe subscriptions, business and admin dashboards (Phase 2) |
| Destination pages for the 8 initial areas | Integrated booking, availability, payments, reviews (Phase 3) |
| Activity, accommodation, restaurant and business directories | AI trip planner, packages, events calendar, Google Maps (Phase 4) |
| Central search with filters, list and map views | Native iOS and Android apps (Phase 5) |
| Customer registration and login (Supabase Auth) | |
| Business registration into a pending-verification queue | |
| Responsive, accessible, installable (basic PWA manifest) | |
| External booking links only; no unverified availability | |

## Stack

React 19 + TypeScript + Vite, Tailwind CSS v4, React Router, Supabase (Postgres, Auth, Storage). Deploys as a static SPA (Vercel/Netlify rewrites included). Without Supabase env vars the site runs in preview mode on clearly marked sample data.

## Roles

`customer`, `business_owner`, `business_staff`, `local_rep`, `content_manager`, `admin`, stored in `user_roles` (separate from profiles so users cannot grant themselves roles). Every new account gets `customer`; registering a business adds `business_owner`. Admin roles are granted by an admin or from the Supabase dashboard.

## Data model (supabase/migrations)

- `profiles` 1:1 with `auth.users`.
- `user_roles` (user, role).
- `destinations` (slug, copy, travel info, coordinates, published flag) and `destination_relations`.
- `categories` (kind: activity / accommodation / restaurant / attraction, SRS groups).
- `businesses` (public SRS 8.1 fields, `status`: pending / approved / rejected / suspended / deactivated, preferred plan, terms timestamp, verification info).
- `business_private` (owner contact name and verification info; owner, staff and ICEBOX staff only).
- `business_members` (owner and staff, used by RLS).
- `listings` one table for all kinds: shared fields (price range and unit, seasons, indoor/outdoor, family and pet friendly, offer, booking URL, rating, featured, status) plus a `details` JSON for kind-specific fields (bedrooms, capacity, duration, amenities). Full-text `tsvector` and trigram indexes for search.
- `listing_media`, `favorites`, `audit_log`.

## Security (RLS)

- Public can read published destinations, categories, and listings that are published **and** whose business is approved.
- Approved businesses are publicly readable; private registration details live in `business_private`. RLS helper functions live in a non-exposed `private` schema.
- A user can register a business only as themselves and only as `pending`. A trigger stops owners from changing their own status or approval fields; status changes are written to `audit_log`.
- Business members manage their own listings and media; staff (admin, content manager) manage everything.
- Verified locally on Postgres 16: self-approval is blocked, pending businesses' listings stay hidden, approval makes them public, and the change is audited.

## Page map

`/` home · `/explore` · `/adventures` · `/stay` · `/restaurants` · `/destinations` and `/destinations/:slug` · `/listing/:slug` · `/businesses` and `/businesses/:slug` · `/search` · `/map` · `/business-with-icebox` (plans) · `/business/register` · `/register` · `/login` · `/account` · `/about` · `/events`, `/deals`, `/plan-my-trip` (coming soon) · `/privacy`, `/terms` (placeholders).

## To go live with Phase 1

1. ~~Create a Supabase project~~ Done: `icebox` project, schema and seed applied.
2. Switch the catalog reads in `src/lib/data.ts` from seed data to Supabase queries once real, approved listings exist.
3. Replace illustrated placeholders with licensed Northern Minnesota photography.
4. Write the privacy policy and terms.
5. Grant the first admin role and add a simple approval screen (or approve from the Supabase table editor until Phase 2's admin dashboard).
6. Choose a host and domain.
