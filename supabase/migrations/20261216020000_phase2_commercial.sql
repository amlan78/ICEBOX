-- Phase 2: plans, subscriptions, invoices, admin tooling, listing limits, media storage.

-- ---------- Profiles get email (so admins can see who signed up) ----------
alter table public.profiles add column if not exists email text;
update public.profiles p set email = u.email from auth.users u where u.id = p.id;

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email);
  insert into public.user_roles (user_id, role) values (new.id, 'customer');
  return new;
end;
$$;

-- ---------- Plans (admin-configurable, SRS 9.1) ----------
create table public.plans (
  tier public.plan_tier primary key,
  name text not null,
  monthly_price numeric(10,2) not null,
  annual_price numeric(10,2) not null,
  max_listings int,                      -- null = unlimited
  staff_accounts int,                    -- null = multiple/unlimited
  features jsonb not null default '[]',  -- [[label, value], ...] for the pricing table
  stripe_price_monthly text,
  stripe_price_annual text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.plans (tier, name, monthly_price, annual_price, max_listings, staff_accounts, sort_order, features) values
  ('starter', 'Starter', 19.99, 199.00, 2, 1, 0,
   '[["Business profile","Yes"],["Photos & videos","Basic"],["Search listing","Yes"],["Activity listings","Basic (2)"],["Booking management","Contact links"],["Special promotions","No"],["Featured placement","No"],["Analytics","Basic"],["Staff accounts","1"]]'),
  ('professional', 'Professional', 49.99, 499.00, 15, 2, 1,
   '[["Business profile","Yes"],["Photos & videos","Enhanced"],["Search listing","Yes"],["Activity listings","Multiple (15)"],["Booking management","Yes"],["Special promotions","Yes"],["Featured placement","Limited"],["Analytics","Standard"],["Staff accounts","2"]]'),
  ('premium', 'Premium', 99.99, 999.00, null, null, 2,
   '[["Business profile","Yes"],["Photos & videos","Enhanced"],["Search listing","Priority"],["Activity listings","Unlimited"],["Booking management","Advanced"],["Special promotions","Yes"],["Featured placement","Priority"],["Analytics","Advanced"],["Staff accounts","Multiple"]]');

-- ---------- Subscriptions (SRS 9.3) ----------
create type public.subscription_status as enum ('trial', 'active', 'past_due', 'canceling', 'canceled', 'suspended');
create type public.billing_interval as enum ('month', 'year');

create table public.subscriptions (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  tier public.plan_tier not null references public.plans (tier),
  status public.subscription_status not null,
  billing_interval public.billing_interval not null default 'month',
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscription_history (
  id bigint generated always as identity primary key,
  business_id uuid not null references public.businesses (id) on delete cascade,
  tier public.plan_tier,
  status public.subscription_status,
  billing_interval public.billing_interval,
  changed_by uuid,
  source text not null default 'system',   -- 'stripe', 'admin', 'system'
  created_at timestamptz not null default now()
);

create table public.invoices (
  id text primary key,                     -- Stripe invoice id
  business_id uuid references public.businesses (id) on delete set null,
  amount_paid numeric(10,2) not null default 0,
  currency text not null default 'usd',
  status text not null,
  hosted_invoice_url text,
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz not null default now()
);
create index invoices_business_idx on public.invoices (business_id);

create or replace function private.log_subscription()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status or new.tier is distinct from old.tier
     or new.billing_interval is distinct from old.billing_interval then
    insert into public.subscription_history (business_id, tier, status, billing_interval, changed_by, source)
    values (new.business_id, new.tier, new.status, new.billing_interval, (select auth.uid()),
            case when (select auth.uid()) is null then 'stripe' else 'admin' end);
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger log_subscription before insert or update on public.subscriptions
  for each row execute function private.log_subscription();

-- Subscription that grants paid features right now.
create or replace function private.business_tier(_business_id uuid)
returns public.plan_tier language sql stable security definer set search_path = ''
as $$
  select s.tier from public.subscriptions s
  where s.business_id = _business_id
    and (s.status in ('active', 'canceling', 'past_due')
         or (s.status = 'trial' and (s.trial_ends_at is null or s.trial_ends_at > now())));
$$;

-- Public listings now also need a live subscription (SRS 9.2: restrict by subscription status).
create or replace function private.listing_is_public(l public.listings)
returns boolean language sql stable security definer set search_path = ''
as $$
  select l.status = 'published' and (
    l.business_id is null or (
      exists (select 1 from public.businesses b where b.id = l.business_id and b.status = 'approved')
      and private.business_tier(l.business_id) is not null
    )
  );
$$;

-- Enforce listing limits per plan on publish.
create or replace function private.enforce_listing_limit()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  _tier public.plan_tier;
  _max int;
  _count int;
begin
  if new.business_id is null or new.status <> 'published' or private.is_staff() then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'published' then
    return new;
  end if;
  _tier := private.business_tier(new.business_id);
  if _tier is null then
    raise exception 'An active ICEBOX plan is required to publish listings.' using errcode = 'P0001';
  end if;
  select max_listings into _max from public.plans where tier = _tier;
  if _max is not null then
    select count(*) into _count from public.listings
      where business_id = new.business_id and status = 'published' and id <> new.id;
    if _count >= _max then
      raise exception 'Your % plan allows % published listings. Upgrade to publish more.', _tier, _max using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;
create trigger enforce_listing_limit before insert or update on public.listings
  for each row execute function private.enforce_listing_limit();

-- Only staff may feature listings.
create or replace function private.guard_listing_fields()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not private.is_staff() then
    if tg_op = 'INSERT' then
      new.is_featured := false; new.rating_avg := null; new.rating_count := 0;
    else
      new.is_featured := old.is_featured; new.rating_avg := old.rating_avg; new.rating_count := old.rating_count;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger guard_listing_fields before insert or update on public.listings
  for each row execute function private.guard_listing_fields();

-- Approval stamps.
create or replace function private.stamp_business_approval()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    new.approved_at := now();
    new.approved_by := (select auth.uid());
  end if;
  return new;
end;
$$;
create trigger stamp_business_approval before update on public.businesses
  for each row execute function private.stamp_business_approval();

-- ---------- RLS ----------
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_history enable row level security;
alter table public.invoices enable row level security;

create policy "plans are public" on public.plans for select to anon, authenticated using (is_active or private.is_staff());
create policy "admin manages plans" on public.plans for all to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));

create policy "members and staff read subscription" on public.subscriptions for select to authenticated
  using (private.is_business_member(business_id) or private.is_staff());
create policy "admin manages subscriptions" on public.subscriptions for all to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));

create policy "members and staff read history" on public.subscription_history for select to authenticated
  using (private.is_business_member(business_id) or private.is_staff());

create policy "members and staff read invoices" on public.invoices for select to authenticated
  using (private.is_business_member(business_id) or private.is_staff());

-- Admins can see all businesses' private details and all profiles already; let staff read roles too.
create policy "staff read roles" on public.user_roles for select to authenticated using (private.is_staff());

-- ---------- Storage for listing and business photos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Files live under <business_id>/...; members of that business (and staff) may write.
create policy "members upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (private.is_staff() or private.is_business_member(((storage.foldername(name))[1])::uuid)));
create policy "members update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (private.is_staff() or private.is_business_member(((storage.foldername(name))[1])::uuid)));
create policy "members delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (private.is_staff() or private.is_business_member(((storage.foldername(name))[1])::uuid)));
