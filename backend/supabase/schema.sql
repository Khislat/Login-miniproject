-- in Supabase SQL editor
create table if not exists public.clinics (
  id uuid primary key,
  name text not null,
  email text unique not null,
  phone text,
  address text,
  created_at timestamptz default timezone('utc', now())
);

create table if not exists public.clinic_members (
  id uuid primary key,
  clinic_id uuid references public.clinics(id) on delete cascade,
  role text not null check (role in ('owner', 'staff', 'worker')),
  member_code text not null,
  password_hash text not null,
  created_at timestamptz default timezone('utc', now())
);

create unique index if not exists clinic_member_unique_idx
  on public.clinic_members (clinic_id, member_code);