// lib/data/load-manager-data.ts
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import type { ManagerData } from "../manager-data";
import { toBooking, toGuest, toProperty } from "./mappers";

/** Loads everything the signed-in user can see (RLS scopes the rows). */
export async function loadManagerData(): Promise<ManagerData> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const [properties, guests, bookings] = await Promise.all([
        supabase
            .from("properties")
            .select("*")
            .order("created_at", { ascending: true }),
        supabase
            .from("guests")
            .select("*")
            .order("created_at", { ascending: true }),
        supabase
            .from("bookings")
            .select("*")
            .order("created_at", { ascending: false }),
    ]);

    if (properties.error)
        throw new Error(`Loading properties: ${properties.error.message}`);
    if (guests.error)
        throw new Error(`Loading guests: ${guests.error.message}`);
    if (bookings.error)
        throw new Error(`Loading bookings: ${bookings.error.message}`);

    // 1. Extract real user name
    const rawName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Host";

    const fullName = rawName;
    const firstName = rawName.split(" ")[0];

    // 2. Compute real current date on the server to avoid hydration mismatches
    const now = new Date();
    const today = new Intl.DateTimeFormat("en-CA").format(now); // YYYY-MM-DD
    const todayFormatted = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    const currentMonth = today.slice(0, 7); // "YYYY-MM"

    return {
        properties: properties.data.map(toProperty),
        guests: guests.data.map(toGuest),
        bookings: bookings.data.map(toBooking),
        fullName,
        firstName,
        email: user.email ?? null,
        today,
        todayFormatted,
        currentMonth,
        now: now.toISOString(),
    };
}
