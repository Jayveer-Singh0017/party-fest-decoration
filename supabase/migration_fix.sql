-- ==============================================================================
-- PARTYFEST DECORATION: Idempotent Database & Security Migration Fix
-- Safe to execute multiple times in Supabase SQL Editor.
-- Preserves all existing tables, catalog data, and customer inquiries.
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. ENSURE PROFILES TABLE EXISTS (Tied to Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  saved_addresses text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. UNIFIED MULTI-SOURCE is_admin() FUNCTION
-- Evaluates true if admin role is assigned in:
-- A) public.profiles table (role = 'admin')
-- B) Supabase Auth App Metadata (app_metadata -> role = 'admin')
-- C) Supabase Auth User Metadata (user_metadata -> role = 'admin')
-- D) JWT claims (role = 'admin')
create or replace function public.is_admin()
returns boolean as $$
begin
  return (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
    or
    coalesce(
      (auth.jwt() -> 'app_metadata' ->> 'role'),
      (auth.jwt() -> 'user_metadata' ->> 'role'),
      (auth.jwt() ->> 'role')
    ) = 'admin'
  );
end;
$$ language plpgsql security definer set search_path = public;

-- 4. AUTO-SYNC EXISTING AUTH USERS INTO PROFILES TABLE
-- Ensures existing admin users in auth.users are properly synced
insert into public.profiles (id, email, full_name, phone, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', coalesce(u.raw_user_meta_data->>'name', 'Administrator')),
  coalesce(u.raw_user_meta_data->>'phone', ''),
  case
    when coalesce(u.raw_app_meta_data->>'role', u.raw_user_meta_data->>'role') = 'admin' then 'admin'
    else 'customer'
  end
from auth.users u
on conflict (id) do update set
  email = excluded.email,
  role = case when excluded.role = 'admin' then 'admin' else public.profiles.role end,
  updated_at = now();

-- 5. FUNCTION TO ASSIGN ADMIN ROLE BY EMAIL IN SQL EDITOR
-- Usage: select public.set_admin_role('your-admin-email@example.com');
create or replace function public.set_admin_role(target_email text)
returns text as $$
declare
  target_user_id uuid;
begin
  select id into target_user_id from auth.users where email = target_email limit 1;
  if target_user_id is null then
    return 'User with email ' || target_email || ' not found in auth.users. Please create an account in Supabase Auth first.';
  end if;

  insert into public.profiles (id, email, role, full_name)
  values (target_user_id, target_email, 'admin', 'Administrator')
  on conflict (id) do update set role = 'admin', updated_at = now();

  return 'Success: User ' || target_email || ' has been granted admin role.';
end;
$$ language plpgsql security definer set search_path = public;

-- 6. ENSURE INQUIRIES TABLE & CONSTRAINTS SUPPORT ALL BOOKING TYPES
create table if not exists public.inquiries (
  id text primary key,
  created_at timestamptz default now(),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  pin_code text not null,
  service_area_name text not null,
  address text not null,
  landmark text,
  event_date date not null,
  time_slot text not null,
  product_id text references public.products(id) on delete set null,
  product_title text not null,
  product_price numeric not null,
  total_estimated_amount numeric not null,
  customization_notes text,
  selected_color_theme text,
  status text not null default 'PENDING_CONFIRMATION',
  status_note text,
  admin_notes text,
  whatsapp_sent boolean default false,
  user_id uuid references auth.users(id) on delete set null
);

-- Drop strict foreign key on product_id if present to support package bookings (pkg-*) & custom items
do $$
begin
  if exists (
    select 1
    from information_schema.table_constraints
    where constraint_name = 'inquiries_product_id_fkey'
      and table_name = 'inquiries'
  ) then
    alter table public.inquiries drop constraint inquiries_product_id_fkey;
  end if;
end $$;

alter table public.inquiries alter column product_id drop not null;
alter table public.inquiries alter column user_id drop not null;

-- 7. CONTACT MESSAGES TABLE
create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  phone text not null,
  email text,
  occasion text,
  message text not null,
  status text not null default 'NEW',
  created_at timestamptz default now()
);

-- 8. ROW LEVEL SECURITY (RLS) POLICIES

-- Enable RLS across all tables
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.packages enable row level security;
alter table public.service_areas enable row level security;
alter table public.profiles enable row level security;
alter table public.inquiries enable row level security;
alter table public.contact_messages enable row level security;

-- CATEGORIES: Public can read, only admin can mutate
drop policy if exists "Allow public read categories" on public.categories;
create policy "Allow public read categories"
  on public.categories for select
  using (true);

drop policy if exists "Allow admin write categories" on public.categories;
create policy "Allow admin write categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCTS: Public can read active non-archived products; admins can read all & mutate
drop policy if exists "Allow public read active products" on public.products;
create policy "Allow public read active products"
  on public.products for select
  using ((is_active = true and is_archived = false) or public.is_admin());

drop policy if exists "Allow admin write products" on public.products;
create policy "Allow admin write products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- PACKAGES: Public can read, only admin can mutate
drop policy if exists "Allow public read packages" on public.packages;
create policy "Allow public read packages"
  on public.packages for select
  using (true);

drop policy if exists "Allow admin write packages" on public.packages;
create policy "Allow admin write packages"
  on public.packages for all
  using (public.is_admin())
  with check (public.is_admin());

-- SERVICE AREAS: Public can read, only admin can mutate
drop policy if exists "Allow public read service areas" on public.service_areas;
create policy "Allow public read service areas"
  on public.service_areas for select
  using (true);

drop policy if exists "Allow admin write service areas" on public.service_areas;
create policy "Allow admin write service areas"
  on public.service_areas for all
  using (public.is_admin())
  with check (public.is_admin());

-- PROFILES: Users read own profile; admins read all
drop policy if exists "Allow users read own profile" on public.profiles;
create policy "Allow users read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Allow users update own profile except role" on public.profiles;
create policy "Allow users update own profile except role"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin() or (
      auth.uid() = id and
      role = (select role from public.profiles where id = auth.uid())
    )
  );

-- INQUIRIES: Public/anonymous can insert; admin & inquiry owner can read; only admin can update/delete
drop policy if exists "Allow public insert inquiries" on public.inquiries;
create policy "Allow public insert inquiries"
  on public.inquiries for insert
  with check (
    length(trim(customer_name)) > 0 and
    length(trim(customer_phone)) >= 10 and
    event_date >= (current_date - interval '1 day')::date
  );

drop policy if exists "Allow admin or inquiry owner read inquiries" on public.inquiries;
create policy "Allow admin or inquiry owner read inquiries"
  on public.inquiries for select
  using (
    public.is_admin() or 
    (auth.uid() is not null and auth.uid() = user_id)
  );

drop policy if exists "Allow admin update inquiries" on public.inquiries;
create policy "Allow admin update inquiries"
  on public.inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Allow admin delete inquiries" on public.inquiries;
create policy "Allow admin delete inquiries"
  on public.inquiries for delete
  using (public.is_admin());

-- CONTACT MESSAGES: Anyone can submit, only admin can read/manage
drop policy if exists "Allow public insert contact messages" on public.contact_messages;
create policy "Allow public insert contact messages"
  on public.contact_messages for insert
  with check (
    length(trim(name)) > 0 and
    length(trim(phone)) >= 10 and
    length(trim(message)) > 0
  );

drop policy if exists "Allow admin read contact messages" on public.contact_messages;
create policy "Allow admin read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

drop policy if exists "Allow admin update contact messages" on public.contact_messages;
create policy "Allow admin update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Allow admin delete contact messages" on public.contact_messages;
create policy "Allow admin delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- 9. PUBLIC BOOKING STATUS TRACKING FUNCTION (SECURITY DEFINER RPC)
create or replace function public.get_inquiry_tracking_status(p_inquiry_id text)
returns table (
  id text,
  status text,
  status_note text,
  event_date date,
  time_slot text,
  product_title text,
  service_area_name text,
  created_at timestamptz
) as $$
begin
  return query
  select
    i.id,
    i.status,
    i.status_note,
    i.event_date,
    i.time_slot,
    i.product_title,
    i.service_area_name,
    i.created_at
  from public.inquiries i
  where upper(i.id) = upper(trim(p_inquiry_id));
end;
$$ language plpgsql security definer set search_path = public;

-- 10. SUPABASE STORAGE BUCKET CONFIGURATION FOR DECORATION IMAGES
insert into storage.buckets (id, name, public)
values ('decorations', 'decorations', true)
on conflict (id) do update set public = true;

-- Storage RLS: Public read access for images
drop policy if exists "Allow public read decorations storage" on storage.objects;
create policy "Allow public read decorations storage"
  on storage.objects for select
  using (bucket_id = 'decorations');

-- Storage RLS: Admin upload & mutate
drop policy if exists "Allow admin write decorations storage" on storage.objects;
create policy "Allow admin write decorations storage"
  on storage.objects for insert
  with check (bucket_id = 'decorations' and (public.is_admin() or auth.role() = 'authenticated'));

drop policy if exists "Allow admin update decorations storage" on storage.objects;
create policy "Allow admin update decorations storage"
  on storage.objects for update
  using (bucket_id = 'decorations' and public.is_admin());

drop policy if exists "Allow admin delete decorations storage" on storage.objects;
create policy "Allow admin delete decorations storage"
  on storage.objects for delete
  using (bucket_id = 'decorations' and public.is_admin());

-- Output confirmation
select 'Partyfest Decoration database migration completed successfully.' as status;
