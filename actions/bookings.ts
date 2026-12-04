"use server";

import { revalidatePath } from "next/cache";
import {
    NOT_SIGNED_IN,
    fail,
    firstIssue,
    nullIfBlank,
} from "@/lib/action-helpers";
import { calculateNights, hasOverlap } from "@/lib/helpers/date-overlap";
import { getAuthedClient } from "@/lib/supabase/authed";
import { describeDbError } from "@/lib/supabase/errors";
import {
    bookingIdSchema,
    bookingStatusSchema,
    createBookingSchema,
    type CreateBookingInput,
} from "@/lib/validations/booking.schema";
import type { BookingStatus } from "@/types/database.types";
import type { ActionResult } from "@/types/action-result";

const OVERLAP_ERROR =
    "These dates overlap an existing booking for this property.";

export async function createBooking(
    input: CreateBookingInput,
): Promise<ActionResult> {
    const parsed = createBookingSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);
    const { supabase } = authed;

    const { property_id, guest_id, check_in, check_out, status, notes } =
        parsed.data;

    const { data: property, error: propertyError } = await supabase
        .from("properties")
        .select("id, nightly_rate")
        .eq("id", property_id)
        .maybeSingle();
    if (propertyError) return fail(describeDbError(propertyError));
    if (!property) return fail("Property not found.");

    if (status !== "cancelled") {
        const { data: existing, error: existingError } = await supabase
            .from("bookings")
            .select("id, check_in, check_out, status")
            .eq("property_id", property_id)
            .neq("status", "cancelled")
            .gt("check_out", check_in);
        if (existingError) return fail(describeDbError(existingError));
        if (hasOverlap(existing, { check_in, check_out })) {
            return fail(OVERLAP_ERROR);
        }
    }

    const nights = calculateNights(check_in, check_out);
    const total_price =
        Math.round(nights * Number(property.nightly_rate) * 100) / 100;

    const { error } = await supabase.from("bookings").insert({
        property_id,
        guest_id,
        check_in,
        check_out,
        total_price,
        status,
        notes: nullIfBlank(notes),
    });
    if (error) {
        return fail(
            describeDbError(error, { "23503": "Property or guest not found." }),
        );
    }

    revalidatePath("/", "layout");
    return { success: true };
}

export async function updateBookingStatus(
    id: string,
    status: BookingStatus,
): Promise<ActionResult> {
    const parsedId = bookingIdSchema.safeParse(id);
    const parsedStatus = bookingStatusSchema.safeParse(status);
    if (!parsedId.success || !parsedStatus.success) {
        return fail("Invalid booking or status.");
    }

    const authed = await getAuthedClient();
    if (!authed) return fail(NOT_SIGNED_IN);
    const { supabase } = authed;

    const { data: current, error: currentError } = await supabase
        .from("bookings")
        .select("id, property_id, check_in, check_out, status")
        .eq("id", parsedId.data)
        .maybeSingle();
    if (currentError) return fail(describeDbError(currentError));
    if (!current) return fail("Booking not found.");

    // Restoring a cancelled booking re-occupies its dates: re-check conflicts.
    if (current.status === "cancelled" && parsedStatus.data !== "cancelled") {
        const { data: others, error: othersError } = await supabase
            .from("bookings")
            .select("id, check_in, check_out, status")
            .eq("property_id", current.property_id)
            .neq("status", "cancelled")
            .gt("check_out", current.check_in);
        if (othersError) return fail(describeDbError(othersError));
        if (hasOverlap(others, current, { excludeBookingId: current.id })) {
            return fail(OVERLAP_ERROR);
        }
    }

    const { error } = await supabase
        .from("bookings")
        .update({ status: parsedStatus.data })
        .eq("id", current.id);
    if (error) return fail(describeDbError(error));

    revalidatePath("/", "layout");
    return { success: true };
}
