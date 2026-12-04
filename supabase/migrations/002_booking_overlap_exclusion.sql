-- 002_booking_overlap_exclusion.sql
-- Prevent double-booking at the database level.
--
-- The application checks for overlapping bookings before inserting, but two
-- concurrent requests could both pass that check and then both insert
-- (check-then-insert race). An exclusion constraint makes Postgres itself
-- reject any second non-cancelled booking whose [check_in, check_out) range
-- overlaps an existing one for the same property. Cancelled bookings are
-- excluded from the constraint via a WHERE clause, so cancelling frees the
-- dates and restoring a booking is re-validated by the same rule.

create extension if not exists btree_gist;

alter table public.bookings
  add constraint bookings_no_date_overlap
  exclude using gist (
    property_id with =,
    daterange(check_in, check_out, '[)') with &&
  )
  where (status <> 'cancelled');
