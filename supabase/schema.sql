-- Run once in the Supabase SQL editor. Safe to run again, and safe to run on
-- a table created by an earlier version of this file.
create table if not exists public.reservations (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  date date not null,
  guests integer not null,
  created_at timestamptz not null default now()
);

alter table public.reservations add column if not exists time text;
alter table public.reservations add column if not exists phone text;
alter table public.reservations add column if not exists notes text;
alter table public.reservations add column if not exists status text not null default 'requested';

-- Visitors may add a booking but may not read, change or delete any.
alter table public.reservations enable row level security;

drop policy if exists "Anyone can request a reservation" on public.reservations;
create policy "Anyone can request a reservation"
  on public.reservations for insert
  to anon
  with check (
    char_length(name) between 2 and 100
    and char_length(email) between 5 and 254
    and (phone is null or char_length(phone) <= 20)
    and (notes is null or char_length(notes) <= 500)
    and time ~ '^[0-2][0-9]:[0-5][0-9]$'
    and guests between 1 and 12
    and date between current_date - 1 and current_date + 90
    and status = 'requested'
  );

-- Newsletter sign-ups. Visitors may add their email but not read the list.
create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.subscribers enable row level security;

drop policy if exists "Anyone can subscribe" on public.subscribers;
create policy "Anyone can subscribe"
  on public.subscribers for insert
  to anon
  with check (char_length(email) between 5 and 254);
