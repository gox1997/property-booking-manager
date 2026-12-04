import type { PostgrestError } from "@supabase/supabase-js";

type DbErrorLike = Pick<PostgrestError, "code" | "message">;

const DEFAULT_MESSAGES: Readonly<Record<string, string>> = {
    "23505": "That value already exists.",
    "23503": "A related record was not found or is still in use.",
    "23514": "One of the values is not allowed.",
    "42501": "You do not have permission to do that.",
};

/** Turns a Postgres/PostgREST error into a message safe to show users. */
export function describeDbError(
    error: DbErrorLike,
    overrides: Readonly<Record<string, string>> = {},
): string {
    return (
        overrides[error.code] ??
        DEFAULT_MESSAGES[error.code] ??
        "Something went wrong. Please try again."
    );
}
