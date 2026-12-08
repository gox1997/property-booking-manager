# ProManage system architecture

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

## Responsibilities

- **Next.js App Router:** route rendering, server components, and application shell.
- **`proxy.ts`:** calls the Supabase session-refresh helper and carries refreshed cookies.
- **Server Components:** load properties, guests, bookings, and user display data for the current authenticated user.
- **Server Actions:** validate input, verify the current user, perform mutations, and revalidate the application layout.
- **Supabase Auth:** email/password and Google OAuth authentication; PKCE code exchange is handled by `/auth/callback`.
- **PostgreSQL:** relational integrity, RLS enforcement, timestamp triggers, and booking overlap protection.
