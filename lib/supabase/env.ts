// Reads Supabase env vars without non-null assertions.
// NEXT_PUBLIC_* must be referenced as literal `process.env.NAME` so Next.js
// can inline them into the browser bundle.

export interface SupabaseEnv {
    url: string;
    anonKey: string;
}

export function getSupabaseEnv(): SupabaseEnv {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
        throw new Error(
            "Missing Supabase env vars: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see .env.example).",
        );
    }

    return { url, anonKey };
}
