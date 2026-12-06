"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { fail, firstIssue } from "@/lib/action-helpers";
import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/validations/auth.schema";
import type { ActionResult } from "@/types/action-result";

export type SignUpResult = ActionResult & {
    /** True when Supabase requires the user to confirm their email first. */
    needsConfirmation?: boolean;
};

export async function signIn(formData: FormData): Promise<ActionResult> {
    const parsed = signInSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return fail("Invalid email or password.");

    revalidatePath("/", "layout");
    return { success: true };
}

export async function signUp(formData: FormData): Promise<SignUpResult> {
    const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const { email, password } = parsed.data;
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return fail(error.message);

    revalidatePath("/", "layout");
    return { success: true, needsConfirmation: data.session === null };
}

export async function signOut(): Promise<void> {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    redirect("/login");
}

/** Return a safe same-origin path, or null when no custom path is supplied. */
function safeNext(value: string): string | null {
    if (
        !value ||
        value === "/dashboard" ||
        !value.startsWith("/") ||
        value.startsWith("//") ||
        value.includes("\\") ||
        /[\u0000-\u001f\u007f]/.test(value)
    ) {
        return null;
    }

    try {
        const parsed = new URL(value, "https://promanage.invalid");
        return parsed.origin === "https://promanage.invalid"
            ? `${parsed.pathname}${parsed.search}${parsed.hash}`
            : null;
    } catch {
        return null;
    }
}

/** Resolve the public request origin behind local and reverse-proxy hosting. */
async function getRequestOrigin(): Promise<string> {
    const requestHeaders = await headers();
    const forwardedHost = requestHeaders
        .get("x-forwarded-host")
        ?.split(",")[0]
        ?.trim();
    const host = forwardedHost || requestHeaders.get("host")?.trim();
    const forwardedProto = requestHeaders
        .get("x-forwarded-proto")
        ?.split(",")[0]
        ?.trim()
        .toLowerCase();

    if (host) {
        const protocol =
            forwardedProto === "http" || forwardedProto === "https"
                ? forwardedProto
                : /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)
                  ? "http"
                  : "https";

        try {
            return new URL(`${protocol}://${host}`).origin.replace(/\/$/, "");
        } catch {
            // Fall through to the configured site URL if the request host is invalid.
        }
    }

    const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (configuredSiteUrl) {
        try {
            return new URL(configuredSiteUrl.replace(/\/+$/, "")).origin.replace(
                /\/$/,
                "",
            );
        } catch {
            // Use the local development origin as the final fallback.
        }
    }

    return "http://localhost:3000";
}

export async function signInWithGoogle(
    next: string = "/dashboard",
): Promise<void> {
    const supabase = await createClient();
    const origin = await getRequestOrigin();
    const safeNextPath = safeNext(next);
    const callbackUrl = new URL("/auth/callback", origin);

    // Keep the default callback URL clean so it exactly matches the common
    // Supabase Redirect URL allowlist entry. Only custom safe paths add `next`.
    if (safeNextPath) {
        callbackUrl.searchParams.set("next", safeNextPath);
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: callbackUrl.toString(),
        },
    });

    if (error || !data.url) {
        redirect("/login?error=oauth_start_failed");
    }

    redirect(data.url); // Redirects to Google's OAuth screen
}
