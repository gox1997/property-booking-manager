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

    return {
        properties: properties.data.map(toProperty),
        guests: guests.data.map(toGuest),
        bookings: bookings.data.map(toBooking),
        userEmail: user.email ?? null,
    };
}
