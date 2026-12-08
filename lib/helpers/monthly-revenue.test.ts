import { describe, expect, it } from "vitest";
import { monthlyConfirmedRevenue } from "./monthly-revenue";
import type { Booking } from "@/lib/manager-data";

const booking = (status: Booking["status"], checkIn = "2026-06-15", total = 100) => ({ status, checkIn, total });

describe("monthlyConfirmedRevenue", () => {
    it("retains confirmed revenue as a stay progresses", () => {
        expect(monthlyConfirmedRevenue([booking("Confirmed")], "2026-06")).toBe(100);
        expect(monthlyConfirmedRevenue([booking("Checked In")], "2026-06")).toBe(100);
        expect(monthlyConfirmedRevenue([booking("Checked Out")], "2026-06")).toBe(100);
    });

    it("excludes pending, cancelled, and other-month bookings", () => {
        expect(monthlyConfirmedRevenue([
            booking("Confirmed", "2026-06-01", 200),
            booking("Checked In", "2026-06-03", 300),
            booking("Checked Out", "2026-05-30", 400),
            booking("Pending", "2026-06-05", 500),
            booking("Cancelled", "2026-06-08", 600),
        ], "2026-06")).toBe(500);
    });
});
