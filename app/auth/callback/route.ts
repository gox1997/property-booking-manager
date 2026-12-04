// app/auth/callback/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/** Only allow same-site relative paths, never //host or absolute URLs. */
function safeNext(value: string | null): string {
    return value && value.startsWith("/") && !value.startsWith("//")
        ? value
        : "/dashboard";
}

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const next = safeNext(searchParams.get("next"));

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Successfully logged in, redirect to the intended page
            return NextResponse.redirect(`${origin}${next}`);
        }
    }

    // If there's an error or no code, redirect back to login
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
