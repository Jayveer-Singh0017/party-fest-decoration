-- ==============================================================================
-- PARTYFEST DECORATION: Supabase Database Schema & Security Migration
-- PostgreSQL DDL with Row Level Security (RLS) & Helper Functions
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. CATEGORIES TABLE
create table if not exists public.categories (
  id text primary key,
  slug text unique not null,
  name text not null,
  short_description text,
  description text,
  banner_image text,
  icon_name text,
  product_count integer default 0,
  is_featured boolean default false,
  meta_title text,
  meta_description text,
  display_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. PRODUCTS TABLE
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  title text not null,
  short_description text,
  full_description text,
  category_id text references public.categories(id) on delete set null,
  category_slug text,
  category_name text,
  current_price numeric not null check (current_price >= 0),
  original_price numeric not null check (original_price >= 0),
  discount_percent integer default 0,
  is_popular boolean default false,
  is_featured boolean default false,
  is_bestseller boolean default false,
  is_customizable boolean default true,
  primary_image text not null,
  gallery_images text[] default '{}',
  inclusions text[] default '{}',
  specifications jsonb default '{}'::jsonb,
  setup_time text,
  balloon_colors text[] default '{}',
  service_areas text[] default '{}',
  tags text[] default '{}',
  rating numeric(3,2) default 5.0,
  reviews_count integer default 1,
  is_active boolean default true,
  is_archived boolean default false,
  image_alt_text text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. CELEBRATION PACKAGES TABLE
create table if not exists public.packages (
  id text primary key,
  slug text unique not null,
  name text not null,
  tier text not null check (tier in ('Silver', 'Gold', 'Platinum', 'Diamond', 'Custom')),
  tagline text,
  description text,
  price numeric not null check (price >= 0),
  original_price numeric not null check (original_price >= 0),
  discount_percent integer default 0,
  image text not null,
  inclusions text[] default '{}',
  popular_for text[] default '{}',
  recommended_venue text,
  setup_hours text,
  is_bestseller boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. SERVICE AREAS TABLE
create table if not exists public.service_areas (
  id text primary key,
  slug text unique not null,
  name text not null,
  state text not null,
  tagline text,
  description text,
  serviced_pin_codes text[] default '{}',
  estimated_lead_hours integer default 4,
  standard_delivery_fee numeric default 0,
  popular_highlights text[] default '{}',
  landmarks text[] default '{}',
  faqs jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 6. USER PROFILES TABLE (Tied to Supabase Auth)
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

-- 7. BOOKING INQUIRIES TABLE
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
  status text not null default 'PENDING_CONFIRMATION' check (
    status in (
      'PENDING_CONFIRMATION',
      'VERIFIED',
      'CONFIRMED',
      'SETUP_IN_PROGRESS',
      'COMPLETED',
      'CANCELLED',
      'RESCHEDULED'
    )
  ),
  status_note text,
  admin_notes text,
  whatsapp_sent boolean default false,
  user_id uuid references auth.users(id) on delete set null
);

-- 8. CONTACT MESSAGES TABLE
create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  phone text not null,
  email text,
  occasion text,
  message text not null,
  status text not null default 'NEW' check (status in ('NEW', 'RESPONDED', 'ARCHIVED')),
  created_at timestamptz default now()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_products_active on public.products(is_active) where is_active = true and is_archived = false;
create index if not exists idx_categories_slug on public.categories(slug);
create index if not exists idx_packages_slug on public.packages(slug);
create index if not exists idx_inquiries_status on public.inquiries(status);
create index if not exists idx_inquiries_user on public.inquiries(user_id);
create index if not exists idx_inquiries_event_date on public.inquiries(event_date);
create index if not exists idx_profiles_role on public.profiles(role);

-- ==============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ==============================================================================

-- Security Definer function to check if the current user is an administrator
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer set search_path = public;

-- Automatically create a profile record when a new user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Secure tracking function: returns non-sensitive status info for public tracking by Reference Code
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

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.packages enable row level security;
alter table public.service_areas enable row level security;
alter table public.profiles enable row level security;
alter table public.inquiries enable row level security;
alter table public.contact_messages enable row level security;

-- CATEGORIES: Public can view, only admin can mutate
create policy "Allow public read categories"
  on public.categories for select
  using (true);

create policy "Allow admin write categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCTS: Public can view active non-archived products; admin can view all & mutate
create policy "Allow public read active products"
  on public.products for select
  using ((is_active = true and is_archived = false) or public.is_admin());

create policy "Allow admin write products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- PACKAGES: Public can view, only admin can mutate
create policy "Allow public read packages"
  on public.packages for select
  using (true);

create policy "Allow admin write packages"
  on public.packages for all
  using (public.is_admin())
  with check (public.is_admin());

-- SERVICE AREAS: Public can view, only admin can mutate
create policy "Allow public read service areas"
  on public.service_areas for select
  using (true);

create policy "Allow admin write service areas"
  on public.service_areas for all
  using (public.is_admin())
  with check (public.is_admin());

-- PROFILES: Users can read own profile; admins can read all
create policy "Allow users read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

-- Users can update their own profile info, but CANNOT self-promote to 'admin'
create policy "Allow users update own profile except role"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin() or (
      auth.uid() = id and
      role = (select role from public.profiles where id = auth.uid())
    )
  );

-- INQUIRIES: Public/anonymous visitors can INSERT only (submit booking inquiry)
create policy "Allow public insert inquiries"
  on public.inquiries for insert
  with check (
    length(trim(customer_name)) > 0 and
    length(trim(customer_phone)) >= 10 and
    event_date >= current_date
  );

-- Only Admin or the authenticated customer who booked it can read the full inquiry details
create policy "Allow admin or inquiry owner read inquiries"
  on public.inquiries for select
  using (public.is_admin() or (auth.uid() is not null and auth.uid() = user_id));

-- Only Admin can update or delete inquiries
create policy "Allow admin update inquiries"
  on public.inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Allow admin delete inquiries"
  on public.inquiries for delete
  using (public.is_admin());

-- CONTACT MESSAGES: Anyone can submit, only admin can read/manage
create policy "Allow public insert contact messages"
  on public.contact_messages for insert
  with check (
    length(trim(name)) > 0 and
    length(trim(phone)) >= 10 and
    length(trim(message)) > 0
  );

create policy "Allow admin read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Allow admin update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Allow admin delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- ==============================================================================
-- STORAGE BUCKET CONFIGURATION (Run in Supabase SQL editor)
-- ==============================================================================
insert into storage.buckets (id, name, public)
values ('decorations', 'decorations', true)
on conflict (id) do nothing;

create policy "Allow public read decorations storage"
  on storage.objects for select
  using (bucket_id = 'decorations');

create policy "Allow admin write decorations storage"
  on storage.objects for insert
  with check (bucket_id = 'decorations' and public.is_admin());

create policy "Allow admin update decorations storage"
  on storage.objects for update
  using (bucket_id = 'decorations' and public.is_admin());

create policy "Allow admin delete decorations storage"
  on storage.objects for delete
  using (bucket_id = 'decorations' and public.is_admin());
