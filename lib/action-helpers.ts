import type { ZodError } from "zod";
import type { ActionResult } from "../types/action-result";

export const NOT_SIGNED_IN = "You need to sign in to do that.";

export function fail(error: string): ActionResult {
    return { success: false, error };
}

/** First validation message, suitable for showing in a form. */
export function firstIssue(error: ZodError): string {
    return error.issues[0]?.message ?? "Invalid input.";
}

/** Empty or whitespace-only strings become null for nullable DB columns. */
export function nullIfBlank(value: string | null | undefined): string | null {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
}
