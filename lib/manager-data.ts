export type BookingStatus =
    | "Confirmed"
    | "Checked In"
    | "Pending"
    | "Checked Out"
    | "Cancelled";
export interface Property {
    id: string;
    name: string;
    address: string;
    rate: number;
    maxGuests: number;
    code: string;
}
export interface Guest {
    id: string;
    name: string;
    email: string;
    phone: string;
    nationality: string;
    documentId: string;
}
export interface Booking {
    id: string;
    propertyId: string;
    guestId: string;
    checkIn: string;
    checkOut: string;
    total: number;
    status: BookingStatus;
    notes?: string;
}
export interface ManagerData {
    properties: Property[];
    guests: Guest[];
    bookings: Booking[];
    fullName: string;
    firstName: string;
    email: string | null;
    today: string; // YYYY-MM-DD for DB filtering
    todayFormatted: string; // e.g., "Monday, June 15, 2026"
    currentMonth: string; // e.g., "2026-06" for monthly stats
    now: string; // ISO timestamp captured on the server (avoids client/server date drift)
}
export const nightsBetween = (start: string, end: string) =>
    Math.round(
        (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) /
            86400000,
    );
export const money = (amount: number) =>
    new Intl.NumberFormat("en-IE", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
    }).format(amount);
export const shortDate = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    });
export const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
