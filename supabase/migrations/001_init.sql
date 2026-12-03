-- 001_init.sql
-- Property & Guest Booking Manager: core schema, constraints, indexes, RLS.
-- Every row is owned by one authenticated user (user_id) and is only
-- visible/editable by that user.

-- ---------------------------------------------------------------------------
-- Helper: keep updated_at current
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- properties
-- ---------------------------------------------------------------------------
create table public.properties (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  name         text not null check (char_length(btrim(name)) > 0),
  address      text,
  code         text,                                   -- short code, e.g. 'PH'
  nightly_rate numeric(10, 2) not null default 0
                 constraint properties_nightly_rate_non_negative check (nightly_rate >= 0),
  max_guests   integer not null default 1
                 constraint properties_max_guests_non_negative check (max_guests >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- Lets bookings reference (id, user_id) so a booking can never point at
  -- another user's property.
  constraint properties_id_user_id_key unique (id, user_id)
);

create index properties_user_id_idx on public.properties (user_id);
create unique index properties_user_id_code_key
  on public.properties (user_id, code) where code is not null;

create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- guests
-- ---------------------------------------------------------------------------
create table public.guests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) > 0),
  email       text,
  phone       text,
  nationality text,
  document_id text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint guests_id_user_id_key unique (id, user_id)
);

create index guests_user_id_idx on public.guests (user_id);
create index guests_user_id_email_idx on public.guests (user_id, email);

create trigger guests_set_updated_at
  before update on public.guests
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- bookings
-- ---------------------------------------------------------------------------
create table public.bookings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  property_id uuid not null,
  guest_id    uuid not null,
  check_in    date not null,
  check_out   date not null,
  total_price numeric(10, 2) not null default 0
                constraint bookings_total_price_non_negative check (total_price >= 0),
  status      text not null default 'pending'
                constraint bookings_status_valid check (
                  status in ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')
                ),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint bookings_dates_valid check (check_out > check_in),

  -- Composite FKs: property and guest must belong to the same user as the booking.
  constraint bookings_property_fk foreign key (property_id, user_id)
    references public.properties (id, user_id) on delete restrict,
  constraint bookings_guest_fk foreign key (guest_id, user_id)
    references public.guests (id, user_id) on delete restrict
);

create index bookings_user_id_idx on public.bookings (user_id);
create index bookings_property_dates_idx on public.bookings (property_id, check_in, check_out);
create index bookings_guest_id_idx on public.bookings (guest_id);
create index bookings_user_status_idx on public.bookings (user_id, status);
create index bookings_user_check_in_idx on public.bookings (user_id, check_in);

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security: auth.uid() = user_id
-- (auth.uid() is wrapped in a subselect so Postgres evaluates it once per query)
-- ---------------------------------------------------------------------------
alter table public.properties enable row level security;
alter table public.guests     enable row level security;
alter table public.bookings   enable row level security;

-- properties
create policy "properties_select_own" on public.properties
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "properties_insert_own" on public.properties
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "properties_update_own" on public.properties
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "properties_delete_own" on public.properties
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- guests
create policy "guests_select_own" on public.guests
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "guests_insert_own" on public.guests
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "guests_update_own" on public.guests
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "guests_delete_own" on public.guests
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- bookings
create policy "bookings_select_own" on public.bookings
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "bookings_insert_own" on public.bookings
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "bookings_update_own" on public.bookings
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "bookings_delete_own" on public.bookings
  for delete to authenticated
  using ((select auth.uid()) = user_id);