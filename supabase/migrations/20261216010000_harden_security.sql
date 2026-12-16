-- Address Supabase security advisors:
-- 1. Helper and trigger functions move to a non-exposed "private" schema (not callable via /rpc).
-- 2. Sensitive registration fields move to business_private; approved businesses become publicly
--    readable through RLS, and public_businesses becomes a security-invoker view.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

alter function public.has_role(public.app_role) set schema private;
alter function public.is_staff() set schema private;
alter function public.is_business_member(uuid) set schema private;
alter function public.listing_is_public(public.listings) set schema private;
alter function public.handle_new_user() set schema private;
alter function public.handle_new_business() set schema private;
alter function public.guard_business_status() set schema private;
alter function public.audit_business_status() set schema private;

-- Bodies referenced public.* helpers by name; repoint them.
create or replace function private.guard_business_status()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not private.is_staff() then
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

-- Private registration details: owner/staff and ICEBOX staff only.
create table public.business_private (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  contact_name text not null,
  verification_info text,
  created_at timestamptz not null default now()
);
insert into public.business_private (business_id, contact_name, verification_info)
  select id, contact_name, verification_info from public.businesses;
alter table public.businesses drop column contact_name, drop column verification_info;

alter table public.business_private enable row level security;
create policy "members and staff read private" on public.business_private for select to authenticated
  using (private.is_business_member(business_id) or private.is_staff());
create policy "owner adds private details" on public.business_private for insert to authenticated
  with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "members and staff update private" on public.business_private for update to authenticated
  using (private.is_business_member(business_id) or private.is_staff())
  with check (private.is_business_member(business_id) or private.is_staff());

-- Approved businesses are public.
create policy "approved businesses are public" on public.businesses for select to anon, authenticated
  using (status = 'approved');

drop view public.public_businesses;
create view public.public_businesses with (security_invoker = true) as
  select id, slug, name, business_category, city, website, description,
         service_destination_ids, logo_url, phone, created_at
  from public.businesses
  where status = 'approved';
grant select on public.public_businesses to anon, authenticated;
