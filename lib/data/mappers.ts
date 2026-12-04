import type {
    Booking as BookingRow,
    BookingStatus as DbBookingStatus,
    Guest as GuestRow,
    Property as PropertyRow,
} from "../../types/database.types";
import type { Booking, BookingStatus, Guest, Property } from "../manager-data";

const DB_TO_LABEL: Readonly<Record<DbBookingStatus, BookingStatus>> = {
    pending: "Pending",
    confirmed: "Confirmed",
    checked_in: "Checked In",
    checked_out: "Checked Out",
    cancelled: "Cancelled",
};

const LABEL_TO_DB: Readonly<Record<BookingStatus, DbBookingStatus>> = {
    Pending: "pending",
    Confirmed: "confirmed",
    "Checked In": "checked_in",
    "Checked Out": "checked_out",
    Cancelled: "cancelled",
};

export const statusToLabel = (status: DbBookingStatus): BookingStatus =>
    DB_TO_LABEL[status];

export const statusToDb = (label: BookingStatus): DbBookingStatus =>
    LABEL_TO_DB[label];

export function toProperty(row: PropertyRow): Property {
    return {
        id: row.id,
        name: row.name,
        address: row.address ?? "",
        rate: Number(row.nightly_rate),
        maxGuests: row.max_guests,
        code: row.code ?? "",
    };
}

export function toGuest(row: GuestRow): Guest {
    return {
        id: row.id,
        name: row.name,
        email: row.email ?? "",
        phone: row.phone ?? "",
        nationality: row.nationality ?? "",
        documentId: row.document_id ?? "",
    };
}

export function toBooking(row: BookingRow): Booking {
    return {
        id: row.id,
        propertyId: row.property_id,
        guestId: row.guest_id,
        checkIn: row.check_in,
        checkOut: row.check_out,
        total: Number(row.total_price),
        status: statusToLabel(row.status),
        notes: row.notes ?? undefined,
    };
}
