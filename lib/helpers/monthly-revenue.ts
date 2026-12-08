import type { Booking } from "@/lib/manager-data";

export function monthlyConfirmedRevenue(
    bookings: Pick<Booking, "status" | "checkIn" | "total">[],
    month: string,
): number {
    return bookings
        .filter(
            (booking) =>
                (booking.status === "Confirmed" ||
                    booking.status === "Checked In" ||
                    booking.status === "Checked Out") &&
                booking.checkIn.startsWith(`${month}-`),
        )
        .reduce((total, booking) => total + booking.total, 0);
}
