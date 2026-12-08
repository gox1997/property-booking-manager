# ProManage — Property & Guest Booking Manager

A property-management web application for managing accommodation properties, guest records, and bookings from a single dashboard.

**Live demo:** [property-booking-manager.vercel.app](https://property-booking-manager.vercel.app/)  
**Repository:** [github.com/gox1997/property-booking-manager](https://github.com/gox1997/property-booking-manager)

> **Project status:** Personal portfolio project. The application is deployed and the author reports that linting, tests, TypeScript checks, production build, and GitHub Actions CI pass. This repository documentation describes the checked-in implementation; it is not a claim of independent penetration testing or a production security certification.

---

## Screenshots and demo

Replace the placeholders below with current screenshots or a short GIF from the deployed application. Use synthetic guest and booking data only; never publish real personal data, access tokens, or credentials.

| Dashboard | Properties |
|---|---|
| `docs/assets/screenshots/dashboard.png` | `docs/assets/screenshots/properties.png` |
| <!-- Add dashboard screenshot --> | <!-- Add properties screenshot --> |

| Bookings | Booking workflow |
|---|---|
| `docs/assets/screenshots/bookings.png` | `docs/assets/screenshots/booking-flow.gif` |
| <!-- Add bookings screenshot --> | <!-- Add booking-flow GIF --> |

Suggested capture checklist:
- Dashboard with realistic synthetic metrics.
- Properties table with a few sample properties.
- Guest directory using fictional guest records.
- Booking list showing more than one booking status.
- Creating a booking and demonstrating that overlapping dates are rejected.

---

## Features

- **Property management:** create, view, update, and delete properties, including address, short code, nightly rate, and maximum guest capacity.
- **Guest directory:** maintain guest contact records and optional nationality/document fields.
- **Booking management:** create bookings linked to a property and a guest; update booking status.
- **Booking price calculation:** calculate the booking total on the server from the property's nightly rate and the number of nights.
- **Double-booking protection:** reject overlapping, non-cancelled bookings for the same property. The database exclusion constraint is the authoritative guard, including concurrent insert attempts.
- **Authentication:** Supabase email/password authentication and Google OAuth using the Supabase SSR cookie-based session flow.
- **User-level data isolation:** PostgreSQL Row-Level Security policies restrict each authenticated user to rows owned by that user.
- **Server-side validation:** Zod schemas validate form/action inputs before database operations.
- **Responsive application shell:** dashboard, properties, guests, and bookings views.

### Booking date semantics

Bookings use half-open date ranges: **`[check_in, check_out)`**. The check-out date is exclusive. For example, a booking ending on 12 June does not overlap another booking starting on 12 June.

Cancelled bookings are excluded from the database overlap constraint and therefore release their dates. Reinstating a cancelled booking is checked again against existing bookings and remains protected by the database constraint.

---

## Technology stack

| Area | Technology |
|---|---|
| Application | Next.js 16 App Router, React 19 |
| Language | TypeScript |
| Styling/UI | Tailwind CSS 4, Base UI, Lucide |
| Authentication and database client | Supabase Auth, `@supabase/ssr`, Supabase JavaScript client |
| Database | PostgreSQL |
| Validation | Zod |
| Tests | Vitest |
| Quality and automation | ESLint, TypeScript, GitHub Actions |
| Deployment | Vercel |

---

## System architecture

```mermaid
flowchart TD
    B["Browser<br/>Dashboard / Login / Register"]
    N["Next.js App Router"]
    P["proxy.ts<br/>Refreshes Supabase session"]
    R["Server Components<br/>Load manager data"]
    A["Server Actions<br/>Properties / Guests / Bookings"]
    V["Zod validation"]
    AC["getAuthedClient()<br/>Supabase Auth getUser()"]
    O["/auth/callback<br/>OAuth PKCE code exchange"]
    S["Supabase Auth"]
    DB[("Supabase PostgreSQL<br/>properties / guests / bookings")]
    RL["Row-Level Security<br/>auth.uid() = user_id"]
    EX["Exclusion constraint<br/>No overlapping active bookings"]

    B --> N
    N --> P
    P --> S
    N --> R
    N --> A
    B --> O
    O --> S
    R --> AC
    A --> V --> AC
    AC --> S
    AC --> DB
    DB --> RL
    DB --> EX
```

### Request and data flow

1. The browser requests a Next.js route.
2. `proxy.ts` calls the Supabase session-refresh helper. The helper validates the user with `supabase.auth.getUser()` and carries refreshed cookies to the response.
3. Server Components load the current user's manager data through the server-side Supabase client.
4. Mutations are performed through Server Actions. Inputs are validated with Zod, and protected actions obtain a verified user through `getAuthedClient()`.
5. Supabase PostgreSQL applies RLS policies to database requests. Database constraints enforce relational integrity and booking date rules independently of the UI.
6. Google OAuth returns through `/auth/callback`, where the one-time authorization code is exchanged for a Supabase session.

The proxy is a session-refresh and navigation layer. It is **not** the only authorization boundary: Server Actions verify the user, and PostgreSQL RLS enforces row-level access.

---

## Database schema overview

The current migrations create three application tables.

### `properties`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | Owner; defaults to `auth.uid()`; references `auth.users` |
| `name` | `text` | Required, non-blank |
| `address` | `text` | Optional |
| `code` | `text` | Optional short code; unique per user when present |
| `nightly_rate` | `numeric(10,2)` | Non-negative |
| `max_guests` | `integer` | Non-negative |
| `created_at`, `updated_at` | `timestamptz` | Creation/update timestamps |

A unique `(id, user_id)` key allows bookings to reference a property and its owner together.

### `guests`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | Owner; defaults to `auth.uid()`; references `auth.users` |
| `name` | `text` | Required, non-blank |
| `email`, `phone` | `text` | Optional |
| `nationality` | `text` | Optional |
| `document_id` | `text` | Optional |
| `created_at`, `updated_at` | `timestamptz` | Creation/update timestamps |

A unique `(id, user_id)` key supports the composite foreign key from bookings.

### `bookings`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | Owner; defaults to `auth.uid()`; references `auth.users` |
| `property_id` | `uuid` | References `(properties.id, properties.user_id)` |
| `guest_id` | `uuid` | References `(guests.id, guests.user_id)` |
| `check_in`, `check_out` | `date` | Check-out must be later than check-in |
| `total_price` | `numeric(10,2)` | Non-negative; calculated server-side on create |
| `status` | `text` | `pending`, `confirmed`, `checked_in`, `checked_out`, or `cancelled` |
| `notes` | `text` | Optional |
| `created_at`, `updated_at` | `timestamptz` | Creation/update timestamps |

Composite foreign keys ensure that a booking cannot reference another user's property or guest. A PostgreSQL exclusion constraint prevents overlapping non-cancelled date ranges for the same property.

### Integrity mechanisms

- `CHECK` constraints reject blank property/guest names, negative rates/prices, invalid guest limits, invalid booking date order, and unsupported booking statuses.
- Composite foreign keys tie each booking's property and guest to the same `user_id` as the booking.
- `set_updated_at()` triggers maintain `updated_at` on updates.
- Indexes support owner-scoped lookups and common booking/property/guest queries.
- Migration `002_booking_overlap_exclusion.sql` enables `btree_gist` and adds the database-level overlap constraint.

---

## Row-Level Security (RLS)

RLS is enabled on all three application tables: `properties`, `guests`, and `bookings`.

Each table has separate policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`, granted to the `authenticated` role.

| Operation | Policy condition |
|---|---|
| Read (`SELECT`) | `USING ((select auth.uid()) = user_id)` |
| Create (`INSERT`) | `WITH CHECK ((select auth.uid()) = user_id)` |
| Update (`UPDATE`) | Both `USING` and `WITH CHECK` require `auth.uid() = user_id` |
| Delete (`DELETE`) | `USING ((select auth.uid()) = user_id)` |

`user_id` defaults to `auth.uid()` when a row is inserted. The `WITH CHECK` clauses also prevent a client from inserting or updating a row so that it belongs to a different user.

The composite booking foreign keys provide an additional integrity boundary: even if an identifier is known, a booking cannot connect to another owner's property or guest.

**Security scope:** these are the policies present in the checked-in SQL migrations. A full production security assessment should additionally test cross-account access with two independent authenticated users and review any future tables, storage buckets, RPC functions, and privileged server credentials.

---

## Getting started

### Prerequisites

- Node.js 20 or later (the repository CI currently uses Node.js 20).
- pnpm `12.3.4` (declared by the `packageManager` field in `package.json`).
- A Supabase project.
- Google OAuth credentials if you want to test Google sign-in locally.

### 1. Clone and install

```bash
git clone https://github.com/gox1997/property-booking-manager.git
cd property-booking-manager
pnpm install --frozen-lockfile
```

### 2. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Set the Supabase project URL and publishable/anon key from **Supabase Dashboard → Project Settings → API**. Never commit `.env.local`.

### 3. Apply database migrations

The repository contains ordered SQL migrations in `supabase/migrations/`. The project ZIP does not include a `supabase/config.toml`, so the documented workflow below applies the migrations to a linked Supabase project using the Supabase CLI.

Install the [Supabase CLI](https://supabase.com/docs/guides/cli), then run:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Review the target project and migration plan before applying changes. Do not run production migrations against a database containing important data without a backup and a deliberate migration review.

Migrations included:

- `001_init.sql` — core tables, constraints, indexes, update triggers, and RLS policies.
- `002_booking_overlap_exclusion.sql` — `btree_gist` extension and the booking date-overlap exclusion constraint.

### 4. Configure authentication

In Supabase Authentication settings:

1. Configure the site's allowed redirect URLs for local development and the deployed application.
2. Enable Google as an authentication provider and enter the Google OAuth client credentials.
3. Use the Supabase-provided Auth callback URL as the **Authorized redirect URI** in Google Cloud Console.
4. Ensure the application callback route (`/auth/callback`) is included in the Supabase redirect URL allowlist.

For local development, the application callback is:

```text
http://localhost:3000/auth/callback
```

For production, use:

```text
https://property-booking-manager.vercel.app/auth/callback
```

The Google Cloud OAuth redirect URI is the Supabase Auth endpoint shown in the Supabase provider configuration; it is not the Next.js callback URL above.

### 5. Run the application

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Run quality checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

The `test` script runs Vitest. The current checked-in unit test covers date-overlap helper logic. The GitHub Actions workflow runs lint, TypeScript checking, unit tests, and a production build on pushes and pull requests targeting `main`.

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/).
3. Configure the production environment variables from `.env.example` in Vercel Project Settings.
4. Confirm the production Supabase URL and public anon/publishable key are for the intended Supabase project.
5. Apply pending SQL migrations to the production Supabase project using the reviewed Supabase CLI workflow.
6. Configure Supabase Auth Site URL and Redirect URL allowlist for the production domain.
7. Configure Google OAuth provider credentials and the Supabase callback URI in Google Cloud Console.
8. Deploy and verify registration, email/password sign-in, Google sign-in, sign-out, session persistence, property/guest/booking CRUD, and overlap rejection.

The deployed demo is available at [https://property-booking-manager.vercel.app/](https://property-booking-manager.vercel.app/).

---

## Repository structure

```text
.
├── actions/                  # Server Actions for auth, properties, guests, bookings
├── app/                      # App Router pages and OAuth callback route
├── components/               # Auth, manager views, and UI components
├── lib/
│   ├── data/                 # Server-side data loading and mappers
│   ├── helpers/              # Date and booking helper logic + unit tests
│   ├── supabase/             # Browser/server clients, auth helpers, proxy logic
│   └── validations/          # Zod schemas
├── supabase/
│   └── migrations/           # Versioned SQL schema and RLS migrations
├── types/                    # Database and action result types
├── .github/workflows/        # CI workflow
├── proxy.ts                  # Next.js request proxy
└── package.json
```

---

## Current limitations and next improvements

The following are useful follow-up engineering tasks, not features claimed as complete:

- Add Playwright end-to-end coverage for authentication and the main property, guest, and booking workflows.
- Add integration tests for RLS isolation using two separate users.
- Add booking guest-count data and enforce `properties.max_guests` if guest capacity is intended to be a booking rule.
- Define and enforce allowed booking status transitions.
- Review whether storing guest identity-document information is necessary; minimize and protect sensitive personal data.
- Add a public product/portfolio landing page and a safe read-only demo account or seeded demo environment.
- Add screenshots/GIFs to the documentation placeholders above.

---

## License

No license file is currently included. All rights reserved unless a license is added to this repository.
