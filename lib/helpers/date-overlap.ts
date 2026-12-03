import type { Booking } from "../../types/database.types";

/** ISO calendar date, 'YYYY-MM-DD'. Check-out day is exclusive. */
export type IsoDate = string;

/** Minimum booking fields needed for overlap checks. */
export type BookingRange = Pick<
    Booking,
    "id" | "check_in" | "check_out" | "status"
>;

export interface DateRange {
    check_in: IsoDate;
    check_out: IsoDate;
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/** True only for real calendar dates in 'YYYY-MM-DD' form (rejects 2026-02-30). */
export function isIsoDate(value: string): boolean {
    const match = ISO_DATE.exec(value);
    if (!match) return false;
    const [, y, m, d] = match;
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    return (
        date.getUTCFullYear() === Number(y) &&
        date.getUTCMonth() === Number(m) - 1 &&
        date.getUTCDate() === Number(d)
    );
}

/** Days since epoch (UTC). Timezone/DST-proof. Throws on invalid input. */
function toDayNumber(value: IsoDate): number {
    if (!isIsoDate(value)) {
        throw new RangeError(`Invalid ISO date: "${value}"`);
    }
    return Math.floor(Date.parse(`${value}T00:00:00Z`) / MS_PER_DAY);
}

/** Number of nights between check-in and check-out. Negative if reversed. */
export function calculateNights(checkIn: IsoDate, checkOut: IsoDate): number {
    return toDayNumber(checkOut) - toDayNumber(checkIn);
}

/**
 * Half-open interval overlap: existing.check_in < new.check_out
 * && existing.check_out > new.check_in.
 * A check-out on the same day as another check-in does NOT overlap.
 */
export function rangesOverlap(
    existing: DateRange,
    candidate: DateRange,
): boolean {
    return (
        toDayNumber(existing.check_in) < toDayNumber(candidate.check_out) &&
        toDayNumber(existing.check_out) > toDayNumber(candidate.check_in)
    );
}

export interface OverlapOptions {
    /** Booking id to ignore, used when editing an existing booking. */
    excludeBookingId?: string;
}

/** Bookings that conflict with the candidate range ('cancelled' ones never do). */
export function findOverlappingBookings(
    existingBookings: readonly BookingRange[],
    candidate: DateRange,
    options: OverlapOptions = {},
): BookingRange[] {
    const { excludeBookingId } = options;
    return existingBookings.filter(
        (booking) =>
            booking.status !== "cancelled" &&
            booking.id !== excludeBookingId &&
            rangesOverlap(booking, candidate),
    );
}

/** True if the candidate range would double-book the property. */
export function hasOverlap(
    existingBookings: readonly BookingRange[],
    candidate: DateRange,
    options: OverlapOptions = {},
): boolean {
    return (
        findOverlappingBookings(existingBookings, candidate, options).length > 0
    );
}
