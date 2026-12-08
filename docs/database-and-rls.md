# Database schema and RLS notes

This document summarizes the schema in `supabase/migrations/001_init.sql` and `002_booking_overlap_exclusion.sql`.

## Tables

### `properties`
- `id` UUID primary key.
- `user_id` UUID owner, defaults to `auth.uid()`, references `auth.users(id)` with cascade delete.
- `name` required and non-blank; `address` and `code` optional.
- `nightly_rate` numeric(10,2), non-negative.
- `max_guests` integer, non-negative.
- `created_at` and `updated_at` timestamps.
- Unique `(id, user_id)` supports composite booking references.
- Partial unique index on `(user_id, code)` when `code IS NOT NULL`.

### `guests`
- `id` UUID primary key.
- `user_id` UUID owner, defaults to `auth.uid()`, references `auth.users(id)` with cascade delete.
- `name` required and non-blank; `email`, `phone`, `nationality`, and `document_id` optional.
- `created_at` and `updated_at` timestamps.
- Unique `(id, user_id)` supports composite booking references.

### `bookings`
- `id` UUID primary key.
- `user_id` UUID owner, defaults to `auth.uid()`, references `auth.users(id)` with cascade delete.
- `property_id` references `properties(id, user_id)`.
- `guest_id` references `guests(id, user_id)`.
- `check_in`, `check_out` dates with `check_out > check_in`.
- `total_price` numeric(10,2), non-negative.
- `status` constrained to `pending`, `confirmed`, `checked_in`, `checked_out`, `cancelled`.
- `notes` optional; timestamps maintained by trigger.

The composite foreign keys require the property, guest, and booking to share the same owner. This is a database integrity guarantee in addition to RLS.

## RLS policies

RLS is enabled on `properties`, `guests`, and `bookings`. For each table, policies target the `authenticated` role:

| Operation | Rule |
|---|---|
| SELECT | `USING ((select auth.uid()) = user_id)` |
| INSERT | `WITH CHECK ((select auth.uid()) = user_id)` |
| UPDATE | `USING` and `WITH CHECK` both require `(select auth.uid()) = user_id` |
| DELETE | `USING ((select auth.uid()) = user_id)` |

The `USING` expression limits which existing rows can be accessed by an operation. The `WITH CHECK` expression validates the resulting row on insert/update. `user_id` defaults to the current authenticated user, but the policy check remains the enforcement boundary.

## Booking overlap constraint

Migration `002_booking_overlap_exclusion.sql` enables `btree_gist` and adds `bookings_no_date_overlap`:

- Same `property_id` values conflict.
- `daterange(check_in, check_out, '[)')` ranges may not overlap.
- Rows with `status = 'cancelled'` are excluded from the constraint.

The `[)` interval means check-in is inclusive and check-out is exclusive. The constraint is enforced by PostgreSQL and closes the check-then-insert race that an application-only availability query cannot prevent.

## Timestamp triggers and indexes

`set_updated_at()` sets `updated_at = now()` before updates on all three tables. Indexes support owner-scoped lookups, property date ranges, guest references, and status/date filters.

## Security review boundary

The SQL policies described here are present in the repository migrations. They should be tested against two separate authenticated users in a non-production environment. This documentation does not claim that a penetration test or independent security audit has been completed.
