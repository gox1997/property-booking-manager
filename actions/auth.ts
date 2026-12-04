"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

/** Only allow same-site relative paths, never //host or absolute URLs. */
function safeNext(value: string): string {
    return value.startsWith("/") && !value.startsWith("//")
        ? value
        : "/dashboard";
}

export async function signInWithGoogle(
    next: string = "/dashboard",
): Promise<void> {
    const supabase = await createClient();
    const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            // Pass the 'next' path so the callback can redirect the user
            // correctly. Sanitized here as defense in depth; the callback
            // route validates it again before redirecting.
            redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}`,
        },
    });

    if (error) {
        throw new Error(error.message);
    }

    if (data.url) {
        redirect(data.url); // Redirects to Google's OAuth screen
    }
}
