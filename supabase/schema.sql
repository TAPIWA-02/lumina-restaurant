-- Run once in the Supabase SQL editor. Safe to run again.
create table if not exists public.reservations (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  date date not null,
  guests integer not null,
  created_at timestamptz not null default now()
);

-- Visitors may add a booking but may not read, change or delete any.
alter table public.reservations enable row level security;

drop policy if exists "Anyone can request a reservation" on public.reservations;
create policy "Anyone can request a reservation"
  on public.reservations for insert
  to anon
  with check (
    char_length(name) between 2 and 100
    and char_length(email) between 5 and 254
    and guests between 1 and 12
    and date >= current_date
  );
