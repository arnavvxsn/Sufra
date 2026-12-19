-- Sufra (سفرة) — Supabase Postgres Schema
-- Strictly follows Google Maps Platform Terms:
-- Only `google_place_id` is stored permanently. Live ratings, reviews & photos
-- are fetched on demand from Google Places API (New) and never persisted here.

create extension if not exists "pgcrypto";

-- 1. User Profiles & AI Taste Preferences
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone_e164 text, -- +965xxxxxxxx
  preferred_locale text default 'en' check (preferred_locale in ('en', 'ar')),
  preferred_cuisines text[] default '{}',
  budget_tier smallint check (budget_tier between 1 and 4),
  spice_level text default 'medium' check (spice_level in ('mild', 'medium', 'spicy')),
  dietary_needs text[] default '{}',
  usual_party_size int default 4,
  taste_summary_en text,
  taste_summary_ar text,
  updated_at timestamptz default now()
);

-- 2. Claimed Restaurants (stores ONLY google_place_id + Sufra-owned metadata)
create table if not exists restaurants (
  id uuid primary key default gen_random_uuid(),
  google_place_id text unique not null,
  owner_id uuid references auth.users(id) on delete set null,
  name_en text not null,
  name_ar text not null,
  area_en text,
  area_ar text,
  governorate text,
  paci_number text,
  is_claimed boolean default false,
  is_promoted boolean default false, -- Clearly labeled sponsored spot (flat fee)
  family_section boolean default false,
  private_room boolean default false,
  wheelchair_accessible boolean default false,
  shisha_free boolean default true,
  deposit_kwd numeric(8,3) default 0.000,
  created_at timestamptz default now()
);

-- 3. Bilingual Menu Items (Sufra-owned, populated by owners or Claude Vision menu photo reader)
create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  category text not null check (category in ('Starters', 'Mains', 'Grills', 'Drinks', 'Desserts')),
  name_en text not null,
  name_ar text not null,
  description_en text,
  description_ar text,
  price_kwd numeric(8,3) not null,
  tags text[] default '{}',
  sold_out boolean default false,
  created_at timestamptz default now()
);

-- 4. Sufra-Owned User Reviews & Dish Ratings (used for "What people love here" AI summaries)
create table if not exists user_reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null,
  verified_diner boolean default false,
  created_at timestamptz default now()
);

create table if not exists dish_ratings (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  dish_name text not null,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz default now(),
  unique (user_id, restaurant_id, dish_name)
);

-- 5. Saved Favourites
create table if not exists favourites (
  user_id uuid not null references auth.users(id) on delete cascade,
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, restaurant_id)
);

-- 6. Hand-Curated Official Social Embeds (Instagram & TikTok — zero scraping)
create table if not exists social_embeds (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'tiktok')),
  post_url text not null,
  creator_handle text not null,
  caption_en text,
  caption_ar text,
  is_ad boolean default false,
  approved boolean default true,
  created_at timestamptz default now()
);

-- 7. Live Floor Tables (Sufra Host one-tap status)
create table if not exists host_tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  label text not null,
  seats int not null,
  section text not null check (section in ('indoor', 'outdoor', 'family', 'private')),
  status text not null default 'free' check (status in ('free', 'booked_soon', 'occupied', 'blocked')),
  updated_at timestamptz default now()
);

-- 8. Instant Reservations
create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  reservation_date date not null,
  time_slot text not null,
  party_size int not null check (party_size between 1 and 40),
  seating text default 'Any',
  occasion text default 'None',
  notes text,
  deposit_kwd numeric(8,3) default 0.000,
  payment_method text default 'KNET',
  status text default 'confirmed' check (status in ('confirmed', 'seated', 'cancelled', 'no_show')),
  created_at timestamptz default now()
);

-- 9. Year 2 Ready: Promotions & Coupons (no 25-30% commissions!)
create table if not exists promotions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  title_en text not null,
  title_ar text not null,
  code text unique,
  discount_type text check (discount_type in ('percent', 'fixed_kwd', 'perk')),
  discount_value numeric(8,3),
  active boolean default true,
  expires_at timestamptz,
  created_at timestamptz default now()
);

-- Row Level Security (enable on all user-facing tables)
alter table profiles enable row level security;
alter table favourites enable row level security;
alter table dish_ratings enable row level security;
alter table user_reviews enable row level security;

create policy "Users manage own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own favourites" on favourites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own dish ratings" on dish_ratings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public can read reviews" on user_reviews
  for select using (true);

create policy "Users insert own reviews" on user_reviews
  for insert with check (auth.uid() = user_id);
