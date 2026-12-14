-- Paste into Supabase > SQL Editor > Run
create table if not exists public.orders_and_reservations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 20),
  branch text not null check (branch in ('Kazanchis','Lebu Varnero','Tulu Dimtu','Ayat Kebirdemena')),
  service_type text not null check (service_type in ('Table Reservation','Pre-Order / Pickup')),
  preferred_datetime timestamptz not null,
  items_notes text,
  payment_method text not null check (payment_method in ('Telebirr','CBE','ETB Cash')),
  status text not null default 'new'
);

alter table public.orders_and_reservations enable row level security;

-- Website visitors (anon key) may ONLY insert. They cannot read, edit or delete.
create policy "Public can submit orders"
  on public.orders_and_reservations for insert to anon with check (true);

-- Staff read the data in the Supabase dashboard (service role bypasses RLS).
-- To let signed-in staff read it in an admin page, add:
-- create policy "Staff can read" on public.orders_and_reservations
--   for select to authenticated using (true);
