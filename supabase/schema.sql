-- Run this in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- User profile linked to Supabase Auth
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  cycle_profile_type text not null default 'standard'
    check (cycle_profile_type in ('standard', 'pcos', 'irregular', 'menopause')),
  cycle_length_preset integer not null default 28,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Period cycles
create table if not exists public.cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date timestamptz not null,
  end_date timestamptz not null,
  flow_intensity text not null default 'medium'
    check (flow_intensity in ('light', 'medium', 'heavy')),
  anomalies text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cycles enable row level security;

drop policy if exists "Users can manage own cycles" on public.cycles;
create policy "Users can manage own cycles"
  on public.cycles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Daily symptoms
create table if not exists public.symptoms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cycle_id text not null default 'unassigned',
  date timestamptz not null,
  symptoms jsonb not null default '{}'::jsonb,
  mood text,
  energy integer,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.symptoms enable row level security;

drop policy if exists "Users can manage own symptoms" on public.symptoms;
create policy "Users can manage own symptoms"
  on public.symptoms for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Curated doctors & J&K OB/GYN hospital directory (supports Male / Female filter)
create table if not exists public.doctors (
  id text primary key,
  name text not null,
  gender text not null check (gender in ('female', 'male', 'both')),
  specialty text not null,
  clinic_name text not null,
  address text not null,
  city text not null,
  phone text,
  latitude double precision not null,
  longitude double precision not null,
  hours text,
  is_open_24_hours boolean not null default false,
  accepts_walk_ins boolean not null default true,
  languages text[] not null default '{}'
);

alter table public.doctors drop constraint if exists doctors_gender_check;
alter table public.doctors
  add constraint doctors_gender_check check (gender in ('female', 'male', 'both'));

alter table public.doctors enable row level security;

drop policy if exists "Anyone can read doctors directory" on public.doctors;
create policy "Anyone can read doctors directory"
  on public.doctors for select
  using (true);

drop policy if exists "Authenticated users can add doctors" on public.doctors;
create policy "Authenticated users can add doctors"
  on public.doctors for insert
  to authenticated
  with check (true);

-- Verified Jammu & Kashmir Maternity, OB/GYN & District Hospitals (all 20 districts)
insert into public.doctors (
  id, name, gender, specialty, clinic_name, address, city, phone,
  latitude, longitude, hours, is_open_24_hours, accepts_walk_ins, languages
) values
  ('jk-srinagar-ld', 'OB/GYN & Maternity Department', 'both', 'Obstetrics, Gynecology & Neonatal Care', 'Lal Ded (LD) Hospital', 'LD Hospital Road, Wazir Bagh, Srinagar 190001', 'Srinagar', null, 34.0706, 74.8012, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-srinagar-skims', 'OB/GYN & Maternity Unit', 'both', 'Tertiary Gynecology & High-Risk Obstetrics', 'SKIMS Soura', 'Soura, Srinagar 190011', 'Srinagar', null, 34.1364, 74.8009, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-srinagar-smhs', 'Gynecology & General OPD', 'both', 'GMC Srinagar Associated Hospital', 'SMHS Hospital', 'Karan Nagar, Srinagar 190010', 'Srinagar', null, 34.0762, 74.7971, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-jammu-smgs', 'OB/GYN & Maternity Department', 'both', 'Tertiary Maternity, Pediatrics & Gynecology', 'SMGS Hospital', 'Rani Park, Ambphalla, Jammu 180001', 'Jammu', null, 32.7327, 74.8645, '24/7 Emergency & OPD', true, true, array['Dogri','Hindi','Urdu','English']),
  ('jk-handwara-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology (GMC Handwara)', 'District Hospital Handwara', 'Handwara Highway, Shaheen Colony, Durashpora, Handwara 193221', 'Handwara', null, 34.4022, 74.2815, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-kupwara-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Kupwara', 'Batergam / Main Hospital Road, Kupwara 193222', 'Kupwara', null, 34.5262, 74.2546, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-baramulla-dh', 'OB/GYN & Maternity Department', 'both', 'Obstetrics & Gynecology (GMC Baramulla)', 'GMC Associated Hospital Baramulla', 'Hospital Road, Kanth Bagh / Azad Gunj, Baramulla 193101', 'Baramulla', null, 34.2090, 74.3436, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-anantnag-dh', 'OB/GYN & Maternity Department', 'both', 'Obstetrics & Gynecology (GMC Anantnag)', 'GMC Associated Hospital Anantnag', 'Sheerpora (Janglat Mandi area), Anantnag 192101', 'Anantnag', null, 33.7311, 75.1487, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-pulwama-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Pulwama', 'College Road / Stadium Road, Pulwama 192301', 'Pulwama', null, 33.8716, 74.8946, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-shopian-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Shopian', 'Naikoo Mohalla / Batpora, Shopian 192303', 'Shopian', null, 33.7191, 74.8323, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-kulgam-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Kulgam', 'Chawalgam, Gousia Colony, Kulgam 192231', 'Kulgam', null, 33.6456, 75.0189, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-bandipora-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Bandipora', 'Nebripora, Nusso, Bandipora 193502', 'Bandipora', null, 34.4170, 74.6499, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-ganderbal-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Ganderbal', 'Duderhama, Ganderbal 191201', 'Ganderbal', null, 34.2266, 74.7719, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-budgam-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'ASYM District Hospital Budgam', 'Near Fire Service Station, Budgam 191111', 'Budgam', null, 34.0205, 74.7200, '24/7 Emergency & OPD', true, true, array['Kashmiri','Urdu','English']),
  ('jk-kathua-gmc', 'OB/GYN & Maternity Department', 'both', 'Obstetrics & Gynecology (GMC Kathua)', 'GMC Associated Hospital Kathua', 'NH 1A, Near Kalibari, Kathua 184101', 'Kathua', null, 32.3865, 75.5173, '24/7 Emergency & OPD', true, true, array['Dogri','Hindi','English']),
  ('jk-rajouri-gmc', 'OB/GYN & Maternity Department', 'both', 'Obstetrics & Gynecology (GMC Rajouri)', 'GMC Associated Hospital Rajouri', 'Kheora, Rajouri 185131', 'Rajouri', null, 33.3792, 74.3094, '24/7 Emergency & OPD', true, true, array['Pahari','Urdu','Hindi','English']),
  ('jk-doda-gmc', 'OB/GYN & Maternity Department', 'both', 'Obstetrics & Gynecology (GMC Doda)', 'GMC Associated Hospital Doda', 'Ghat Area, Near Bus Stand, Doda 182202', 'Doda', null, 33.1492, 75.5477, '24/7 Emergency & OPD', true, true, array['Kashmiri','Dogri','Urdu','English']),
  ('jk-udhampur-gmc', 'OB/GYN & Maternity Department', 'both', 'Obstetrics & Gynecology (GMC Udhampur)', 'GMC Associated Hospital Udhampur', 'Salan Talab Road, Adarsh Colony, Udhampur 182101', 'Udhampur', null, 32.9160, 75.1416, '24/7 Emergency & OPD', true, true, array['Dogri','Hindi','English']),
  ('jk-samba-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Samba', 'Main Bazar / Keeli Mandi, Samba 184121', 'Samba', null, 32.5638, 75.1182, '24/7 Emergency & OPD', true, true, array['Dogri','Hindi','English']),
  ('jk-reasi-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Reasi', 'Aghar Ballain, Main Market, Reasi 182311', 'Reasi', null, 33.0815, 74.8350, '24/7 Emergency & OPD', true, true, array['Dogri','Hindi','English']),
  ('jk-ramban-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Ramban', 'NH-44, Upper Bazaar / Kutchery Road, Ramban 182144', 'Ramban', null, 33.2463, 75.1939, '24/7 Emergency & OPD', true, true, array['Kashmiri','Dogri','Urdu','English']),
  ('jk-kishtwar-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'District Hospital Kishtwar', 'Near Police Station / Chowgan Ground Road, Kishtwar 182204', 'Kishtwar', null, 33.3116, 75.7662, '24/7 Emergency & OPD', true, true, array['Kashmiri','Dogri','Urdu','English']),
  ('jk-poonch-dh', 'OB/GYN & Maternity Wing', 'both', 'Obstetrics & Gynecology', 'Raja Sukhdev Singh District Hospital Poonch', 'College Road / Radio Station Road, Poonch 185101', 'Poonch', null, 33.7679, 74.0923, '24/7 Emergency & OPD', true, true, array['Pahari','Urdu','Hindi','English'])
on conflict (id) do update set
  name = excluded.name,
  gender = excluded.gender,
  specialty = excluded.specialty,
  clinic_name = excluded.clinic_name,
  address = excluded.address,
  city = excluded.city,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  hours = excluded.hours,
  is_open_24_hours = excluded.is_open_24_hours;
