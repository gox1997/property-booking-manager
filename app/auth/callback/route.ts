// app/auth/callback/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { safeNext } from "@/lib/helpers/safe-next";

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const next = safeNext(searchParams.get("next"));

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // The route handler's cookies() writes persist the exchanged PKCE
            // verifier/session cookies on this redirect response.
            return NextResponse.redirect(new URL(next, origin));
        }
    }

    // If there's an error or no code, redirect back to login
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
