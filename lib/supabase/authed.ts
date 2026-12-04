import { createClient } from "./server";

export type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export interface AuthedClient {
    supabase: SupabaseServerClient;
    userId: string;
}

/** Server client plus the verified user, or null when not signed in. */
export async function getAuthedClient(): Promise<AuthedClient | null> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    return user ? { supabase, userId: user.id } : null;
}
