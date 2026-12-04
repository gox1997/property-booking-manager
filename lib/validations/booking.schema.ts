import { z } from "zod";
import {
    BOOKING_STATUSES,
    type TablesInsert,
} from "../../types/database.types";
import { isIsoDate } from "../helpers/date-overlap";

const isoDate = z
    .string()
    .refine(isIsoDate, { message: "Must be a valid date (YYYY-MM-DD)" });
const optionalText = (max: number) => z.string().trim().max(max).nullish();

export const bookingStatusSchema = z.enum(BOOKING_STATUSES);

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------
export const propertySchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(120),
    address: optionalText(255),
    code: z.string().trim().min(1).max(8).nullish(),
    nightly_rate: z.number().min(0, "Rate cannot be negative").max(1_000_000),
    max_guests: z
        .number()
        .int()
        .min(0, "Guest limit cannot be negative")
        .max(1_000),
});
export const propertyUpdateSchema = propertySchema.partial();

// ---------------------------------------------------------------------------
// Guests
// ---------------------------------------------------------------------------
export const guestSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.string().trim().max(255).pipe(z.email()).nullish(),
    phone: optionalText(40),
    nationality: optionalText(80),
    document_id: optionalText(64),
});
export const guestUpdateSchema = guestSchema.partial();

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------
const bookingBaseSchema = z.object({
    property_id: z.uuid(),
    guest_id: z.uuid(),
    check_in: isoDate,
    check_out: isoDate,
    total_price: z.number().min(0, "Price cannot be negative").max(100_000_000),
    status: bookingStatusSchema,
    notes: optionalText(2_000),
});

type DatePair = { check_in?: string; check_out?: string };

/** Only compares when both dates are present (they are already format-checked). */
function checkOutAfterCheckIn({ check_in, check_out }: DatePair): boolean {
    if (check_in === undefined || check_out === undefined) return true;
    return check_out > check_in; // ISO dates compare correctly as strings
}
const dateOrderIssue = {
    message: "Check-out must be after check-in",
    path: ["check_out"],
};

/** Client input for creating a booking: the server computes total_price. */
export const createBookingSchema = bookingBaseSchema
    .omit({ total_price: true })
    .refine(checkOutAfterCheckIn, dateOrderIssue);

export const bookingIdSchema = z.uuid();

export const bookingSchema = bookingBaseSchema.refine(
    checkOutAfterCheckIn,
    dateOrderIssue,
);
export const bookingUpdateSchema = bookingBaseSchema
    .partial()
    .refine(checkOutAfterCheckIn, dateOrderIssue);

export type PropertyInput = z.infer<typeof propertySchema>;
export type PropertyUpdateInput = z.infer<typeof propertyUpdateSchema>;
export type GuestInput = z.infer<typeof guestSchema>;
export type GuestUpdateInput = z.infer<typeof guestUpdateSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type BookingUpdateInput = z.infer<typeof bookingUpdateSchema>;

// Compile-time guard: validated input must stay assignable to the DB insert types.
type Assert<T extends true> = T;
export type _PropertyMatchesDb = Assert<
    PropertyInput extends TablesInsert<"properties"> ? true : false
>;
export type _GuestMatchesDb = Assert<
    GuestInput extends TablesInsert<"guests"> ? true : false
>;
export type _BookingMatchesDb = Assert<
    BookingInput extends TablesInsert<"bookings"> ? true : false
>;
