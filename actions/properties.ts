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
    propertySchema,
    type PropertyInput,
} from "@/lib/validations/booking.schema";
import type { ActionResult } from "@/types/action-result";

const NOT_FOUND = "Property not found.";

export async function createProperty(
    input: PropertyInput,
): Promise<ActionResult> {
    const parsed = propertySchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);

    const { name, address, nightly_rate, max_guests } = parsed.data;
    const { error } = await authed.supabase.from("properties").insert({
        name,
        address: nullIfBlank(address),
        nightly_rate,
        max_guests,
    });
    if (error) return fail(describeDbError(error));

    revalidatePath("/", "layout");
    return { success: true };
}

export async function updateProperty(
    id: string,
    input: PropertyInput,
): Promise<ActionResult> {
    const parsedId = bookingIdSchema.safeParse(id);
    if (!parsedId.success) return fail(NOT_FOUND);
    const parsed = propertySchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);

    const { name, address, nightly_rate, max_guests } = parsed.data;
    const { data, error } = await authed.supabase
        .from("properties")
        .update({
            name,
            address: nullIfBlank(address),
            nightly_rate,
            max_guests,
        })
        .eq("id", parsedId.data)
        .select("id");
    if (error) return fail(describeDbError(error));
    if (data.length === 0) return fail(NOT_FOUND);

    revalidatePath("/", "layout");
    return { success: true };
}

export async function deleteProperty(id: string): Promise<ActionResult> {
    const parsedId = bookingIdSchema.safeParse(id);
    if (!parsedId.success) return fail(NOT_FOUND);

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);

    const { data, error } = await authed.supabase
        .from("properties")
        .delete()
        .eq("id", parsedId.data)
        .select("id");
    if (error) {
        return fail(
            describeDbError(error, {
                "23503":
                    "This property still has bookings. Cancel or delete them first.",
            }),
        );
    }
    if (data.length === 0) return fail(NOT_FOUND);

    revalidatePath("/", "layout");
    return { success: true };
}
