import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
    it("preserves valid local destinations, including query and hash", () => {
        expect(safeNext("/bookings?view=calendar#today")).toBe("/bookings?view=calendar#today");
        expect(safeNext("/properties/../bookings")).toBe("/bookings");
    });

    it("rejects external, ambiguous, and malformed destinations", () => {
        for (const value of [
            undefined, null, ["/bookings"], "", "https://evil.example/", "//evil.example/",
            "/\\evil.example/", "/\t/evil.example/", "/foo/..//evil.example/",
            "/%2f%2fevil.example/", "/%5cevil.example/",
        ]) {
            expect(safeNext(value)).toBe("/dashboard");
        }
    });
});
