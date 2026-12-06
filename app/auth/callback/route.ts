// app/auth/callback/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/** Only allow same-site relative paths, never //host or absolute URLs. */
function safeNext(value: string | null): string {
    if (
        !value ||
        !value.startsWith("/") ||
        value.startsWith("//") ||
        value.includes("\\") ||
        /[\u0000-\u001f\u007f]/.test(value)
    ) {
        return "/dashboard";
    }

    try {
        const parsed = new URL(value, "https://promanage.invalid");
        return parsed.origin === "https://promanage.invalid"
            ? `${parsed.pathname}${parsed.search}${parsed.hash}`
            : "/dashboard";
    } catch {
        return "/dashboard";
    }
}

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
