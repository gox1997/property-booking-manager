"use server";

import { revalidatePath } from "next/cache";
import {
    NOT_SIGNED_IN,
    fail,
    firstIssue,
    nullIfBlank,
} from "@/lib/action-helpers";
import { getAuthedClient } from "@/lib/supabase/authed";
import { describeDbError } from "@/lib/supabase/errors";
import {
    bookingIdSchema,
    guestSchema,
    type GuestInput,
} from "@/lib/validations/booking.schema";
import type { ActionResult } from "@/types/action-result";

const NOT_FOUND = "Guest not found.";

export async function createGuest(input: GuestInput): Promise<ActionResult> {
    const parsed = guestSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);

    const { name, email, phone, nationality, document_id } = parsed.data;
    const { error } = await authed.supabase.from("guests").insert({
        name,
        email: nullIfBlank(email),
        phone: nullIfBlank(phone),
        nationality: nullIfBlank(nationality),
        document_id: nullIfBlank(document_id),
    });
    if (error) return fail(describeDbError(error));

    revalidatePath("/", "layout");
    return { success: true };
}

export async function updateGuest(
    id: string,
    input: GuestInput,
): Promise<ActionResult> {
    const parsedId = bookingIdSchema.safeParse(id);
    if (!parsedId.success) return fail(NOT_FOUND);
    const parsed = guestSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);

    const { name, email, phone, nationality, document_id } = parsed.data;
    const { data, error } = await authed.supabase
        .from("guests")
        .update({
            name,
            email: nullIfBlank(email),
            phone: nullIfBlank(phone),
            nationality: nullIfBlank(nationality),
            document_id: nullIfBlank(document_id),
        })
        .eq("id", parsedId.data)
        .select("id");
    if (error) return fail(describeDbError(error));
    if (data.length === 0) return fail(NOT_FOUND);

    revalidatePath("/", "layout");
    return { success: true };
}

export async function deleteGuest(id: string): Promise<ActionResult> {
    const parsedId = bookingIdSchema.safeParse(id);
    if (!parsedId.success) return fail(NOT_FOUND);

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);

    const { data, error } = await authed.supabase
        .from("guests")
        .delete()
        .eq("id", parsedId.data)
        .select("id");
    if (error) {
        return fail(
            describeDbError(error, {
                "23503": "This guest has bookings and can't be deleted.",
            }),
        );
    }
    if (data.length === 0) return fail(NOT_FOUND);

    revalidatePath("/", "layout");
    return { success: true };
}
