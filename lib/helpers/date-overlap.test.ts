import { describe, expect, it } from "vitest";
import {
    calculateNights,
    findOverlappingBookings,
    hasOverlap,
    isIsoDate,
    rangesOverlap,
} from "./date-overlap";

const booking = (
    id: string,
    check_in: string,
    check_out: string,
    status: "confirmed" | "cancelled" = "confirmed",
) => ({ id, check_in, check_out, status });

describe("isIsoDate", () => {
    it("accepts real calendar dates", () => {
        expect(isIsoDate("2026-06-15")).toBe(true);
        expect(isIsoDate("2024-02-29")).toBe(true); // leap year
    });
    it("rejects malformed or impossible dates", () => {
        expect(isIsoDate("2026-2-5")).toBe(false);
        expect(isIsoDate("2026-02-30")).toBe(false);
        expect(isIsoDate("2026-13-01")).toBe(false);
        expect(isIsoDate("not-a-date")).toBe(false);
    });
});

describe("calculateNights", () => {
    it("counts nights between two dates", () => {
        expect(calculateNights("2026-06-01", "2026-06-03")).toBe(2);
        expect(calculateNights("2026-06-01", "2026-06-01")).toBe(0);
    });
    it("is negative for reversed ranges", () => {
        expect(calculateNights("2026-06-03", "2026-06-01")).toBe(-2);
    });
    it("throws on invalid input", () => {
        expect(() => calculateNights("2026-06-01", "bad")).toThrow(RangeError);
    });
});

describe("rangesOverlap", () => {
    const existing = { check_in: "2026-06-10", check_out: "2026-06-15" };

    it("detects partial overlap at either end", () => {
        expect(
            rangesOverlap(existing, { check_in: "2026-06-14", check_out: "2026-06-16" }),
        ).toBe(true);
        expect(
            rangesOverlap(existing, { check_in: "2026-06-08", check_out: "2026-06-11" }),
        ).toBe(true);
    });
    it("detects full containment", () => {
        expect(
            rangesOverlap(existing, { check_in: "2026-06-01", check_out: "2026-06-30" }),
        ).toBe(true);
    });
    it("treats touching boundaries as non-overlapping (checkout day exclusive)", () => {
        expect(
            rangesOverlap(existing, { check_in: "2026-06-15", check_out: "2026-06-18" }),
        ).toBe(false);
        expect(
            rangesOverlap(existing, { check_in: "2026-06-07", check_out: "2026-06-10" }),
        ).toBe(false);
    });
    it("handles DST weeks without drift", () => {
        // EU DST change: 2026-03-29. A stay across it must still be 2 nights.
        expect(calculateNights("2026-03-28", "2026-03-30")).toBe(2);
        expect(
            rangesOverlap(
                { check_in: "2026-03-28", check_out: "2026-03-30" },
                { check_in: "2026-03-30", check_out: "2026-04-01" },
            ),
        ).toBe(false);
    });
});

describe("findOverlappingBookings / hasOverlap", () => {
    const bookings = [
        booking("a", "2026-06-01", "2026-06-05"),
        booking("b", "2026-06-10", "2026-06-12", "cancelled"),
        booking("c", "2026-06-20", "2026-06-25"),
    ];
    const candidate = { check_in: "2026-06-11", check_out: "2026-06-22" };

    it("ignores cancelled bookings", () => {
        expect(findOverlappingBookings(bookings, candidate).map((b) => b.id)).toEqual([
            "c",
        ]);
    });
    it("excludes the booking being edited", () => {
        expect(
            findOverlappingBookings(bookings, candidate, { excludeBookingId: "c" }),
        ).toHaveLength(0);
        expect(hasOverlap(bookings, candidate, { excludeBookingId: "c" })).toBe(false);
    });
    it("reports overlap when one exists", () => {
        expect(hasOverlap(bookings, { check_in: "2026-06-03", check_out: "2026-06-04" })).toBe(
            true,
        );
    });
});
