-- ICEBOX Phase 1 schema: destinations, businesses, listings, profiles, roles, favorites.
-- Phase 2+ tables (subscriptions, bookings, packages, events) are added in later migrations.

create extension if not exists pg_trgm with schema extensions;

-- ---------- Enums ----------
create type public.app_role as enum (
  'customer', 'business_owner', 'business_staff', 'local_rep', 'content_manager', 'admin'
);
create type public.business_status as enum (
  'pending', 'approved', 'rejected', 'suspended', 'deactivated'
);
create type public.listing_kind as enum (
  'activity', 'accommodation', 'restaurant', 'attraction'
);
create type public.listing_status as enum ('draft', 'published', 'archived');
create type public.season as enum ('winter', 'spring', 'summer', 'fall');
create type public.setting as enum ('indoor', 'outdoor', 'both');
create type public.plan_tier as enum ('starter', 'professional', 'premium');

-- ---------- Profiles & roles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Roles live in their own table so a user cannot grant themselves a role by editing their profile.
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create or replace function public.has_role(_role public.app_role)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = _role
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role in ('admin', 'content_manager')
  );
$$;

-- New auth user -> profile + customer role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  insert into public.user_roles (user_id, role) values (new.id, 'customer');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Destinations ----------
create table public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  region text not null default 'Northern Minnesota',
  summary text not null default '',
  description text not null default '',
  travel_info text not null default '',
  hero_image_url text,
  lat double precision,
  lng double precision,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.destination_relations (
  destination_id uuid not null references public.destinations (id) on delete cascade,
  related_id uuid not null references public.destinations (id) on delete cascade,
  primary key (destination_id, related_id),
  check (destination_id <> related_id)
);

-- ---------- Categories ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  kind public.listing_kind not null,
  group_name text,               -- e.g. 'Winter Activities', 'Resorts & Hotels'
  sort_order int not null default 0
);

-- ---------- Businesses ----------
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete restrict,
  slug text not null unique,
  name text not null,
  business_category text not null,        -- SRS 8.4 category
  contact_name text not null,
  email text not null,
  phone text,
  address text,
  city text,
  state text default 'MN',
  postal_code text,
  website text,
  description text not null default '',
  service_destination_ids uuid[] not null default '{}',
  verification_info text,                 -- visible to owner + staff only
  logo_url text,
  preferred_plan public.plan_tier not null default 'starter',
  status public.business_status not null default 'pending',
  status_reason text,
  terms_accepted_at timestamptz not null,
  approved_at timestamptz,
  approved_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index businesses_status_idx on public.businesses (status);
create index businesses_owner_idx on public.businesses (owner_id);

create table public.business_members (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'staff')),
  primary key (business_id, user_id)
);

create or replace function public.is_business_member(_business_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.business_members
    where business_id = _business_id and user_id = (select auth.uid())
  );
$$;

-- Owner becomes a member automatically, and gets the business_owner role.
create or replace function public.handle_new_business()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.business_members (business_id, user_id, role)
  values (new.id, new.owner_id, 'owner') on conflict do nothing;
  insert into public.user_roles (user_id, role)
  values (new.owner_id, 'business_owner') on conflict do nothing;
  return new;
end;
$$;

create trigger on_business_created
  after insert on public.businesses
  for each row execute function public.handle_new_business();

-- Owners may edit their profile but never their own status/approval fields.
create or replace function public.guard_business_status()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Requests without a user (service role, SQL editor) are trusted; signed-in non-staff are not.
  if (select auth.uid()) is not null and not public.is_staff() then
    new.status := old.status;
    new.status_reason := old.status_reason;
    new.approved_at := old.approved_at;
    new.approved_by := old.approved_by;
    new.owner_id := old.owner_id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger guard_business_status
  before update on public.businesses
  for each row execute function public.guard_business_status();

-- ---------- Listings (activities, accommodations, restaurants, attractions) ----------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses (id) on delete cascade, -- null = ICEBOX-curated attraction
  destination_id uuid references public.destinations (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  kind public.listing_kind not null,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  description text not null default '',
  address text,
  lat double precision,
  lng double precision,
  price_from numeric(10,2),
  price_to numeric(10,2),
  price_unit text,                          -- 'per person', 'per night', 'per hour'
  seasons public.season[] not null default '{}',
  setting public.setting not null default 'outdoor',
  family_friendly boolean not null default false,
  pet_friendly boolean not null default false,
  has_offer boolean not null default false,
  offer_text text,
  booking_url text,                         -- Phase 1: external booking links only
  contact_phone text,
  contact_email text,
  details jsonb not null default '{}',      -- kind-specific fields (duration, capacity, bedrooms, amenities...)
  rating_avg numeric(2,1),
  rating_count int not null default 0,
  is_featured boolean not null default false,
  status public.listing_status not null default 'draft',
  search tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index listings_search_idx on public.listings using gin (search);
create index listings_title_trgm_idx on public.listings using gin (title extensions.gin_trgm_ops);
create index listings_kind_status_idx on public.listings (kind, status);
create index listings_destination_idx on public.listings (destination_id);
create index listings_category_idx on public.listings (category_id);
create index listings_business_idx on public.listings (business_id);
create index listings_seasons_idx on public.listings using gin (seasons);

create table public.listing_media (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  url text not null,
  alt text not null default '',
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  sort_order int not null default 0
);

-- A listing is public only if published AND (curated OR its business is approved).
create or replace function public.listing_is_public(l public.listings)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select l.status = 'published' and (
    l.business_id is null or exists (
      select 1 from public.businesses b where b.id = l.business_id and b.status = 'approved'
    )
  );
$$;

-- ---------- Favorites ----------
create table public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- ---------- Audit log ----------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.audit_business_status()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    insert into public.audit_log (actor_id, action, entity, entity_id, detail)
    values ((select auth.uid()), 'business.status_changed', 'business', new.id,
            jsonb_build_object('from', old.status, 'to', new.status, 'reason', new.status_reason));
  end if;
  return new;
end;
$$;

create trigger audit_business_status
  after update on public.businesses
  for each row execute function public.audit_business_status();

-- ---------- Public business view (hides verification + contact internals) ----------
create view public.public_businesses with (security_invoker = false) as
  select id, slug, name, business_category, city, website, description,
         service_destination_ids, logo_url, phone, created_at
  from public.businesses
  where status = 'approved';
grant select on public.public_businesses to anon, authenticated;

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.destinations enable row level security;
alter table public.destination_relations enable row level security;
alter table public.categories enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.listings enable row level security;
alter table public.listing_media enable row level security;
alter table public.favorites enable row level security;
alter table public.audit_log enable row level security;

-- profiles
create policy "own profile read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_role('admin'));
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- user_roles: users see their own; only admins manage.
create policy "own roles read" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "admin manages roles" on public.user_roles for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- destinations, relations, categories: public read of published; staff write.
create policy "published destinations" on public.destinations for select to anon, authenticated
  using (is_published or public.is_staff());
create policy "staff manage destinations" on public.destinations for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy "read relations" on public.destination_relations for select to anon, authenticated using (true);
create policy "staff manage relations" on public.destination_relations for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy "read categories" on public.categories for select to anon, authenticated using (true);
create policy "staff manage categories" on public.categories for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- businesses: full row only for members and staff (public reads go through public_businesses).
create policy "members and staff read business" on public.businesses for select to authenticated
  using (public.is_business_member(id) or public.is_staff() or public.has_role('local_rep'));
create policy "register own business" on public.businesses for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending');
create policy "owner or staff update business" on public.businesses for update to authenticated
  using (owner_id = (select auth.uid()) or public.is_staff())
  with check (owner_id = (select auth.uid()) or public.is_staff());
create policy "admin delete business" on public.businesses for delete to authenticated
  using (public.has_role('admin'));

-- business_members
create policy "members read membership" on public.business_members for select to authenticated
  using (user_id = (select auth.uid()) or public.is_business_member(business_id) or public.is_staff());
create policy "owner or admin manage members" on public.business_members for all to authenticated
  using (public.has_role('admin') or exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())))
  with check (public.has_role('admin') or exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));

-- listings
create policy "public listings" on public.listings for select to anon, authenticated
  using (public.listing_is_public(listings)
         or (business_id is not null and public.is_business_member(business_id))
         or public.is_staff());
create policy "members create listings" on public.listings for insert to authenticated
  with check ((business_id is not null and public.is_business_member(business_id)) or public.is_staff());
create policy "members update listings" on public.listings for update to authenticated
  using ((business_id is not null and public.is_business_member(business_id)) or public.is_staff())
  with check ((business_id is not null and public.is_business_member(business_id)) or public.is_staff());
create policy "members delete listings" on public.listings for delete to authenticated
  using ((business_id is not null and public.is_business_member(business_id)) or public.is_staff());

-- listing_media follows its listing.
create policy "read media of visible listings" on public.listing_media for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "members manage media" on public.listing_media for all to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id
                 and ((l.business_id is not null and public.is_business_member(l.business_id)) or public.is_staff())))
  with check (exists (select 1 from public.listings l where l.id = listing_id
                 and ((l.business_id is not null and public.is_business_member(l.business_id)) or public.is_staff())));

-- favorites
create policy "own favorites" on public.favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- audit_log: admins read; writes only via security definer triggers.
create policy "admin reads audit" on public.audit_log for select to authenticated
  using (public.has_role('admin'));
