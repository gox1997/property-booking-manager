"use client";
import { useMemo, useState, useTransition } from "react";
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    List,
    Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { updateBookingStatus } from "@/actions/bookings";
import { statusToDb } from "@/lib/data/mappers";
import {
    BookingStatus,
    money,
    nightsBetween,
    shortDate,
} from "@/lib/manager-data";
import { Avatar, Status } from "./dashboard";
import { useManager } from "./store";

const statuses: BookingStatus[] = [
    "Confirmed",
    "Checked In",
    "Pending",
    "Checked Out",
    "Cancelled",
];

export function BookingsView() {
    const {
        bookings,
        guests,
        properties,
        setBookingOpen,
        currentMonth,
        today,
    } = useManager();
    const [statusError, setStatusError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();
    const [view, setView] = useState<"list" | "calendar">("list");
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("All statuses");
    const [propertyFilter, setPropertyFilter] = useState("All properties");
    const [selected, setSelected] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const [month, setMonth] = useState(
        () => new Date(`${currentMonth}-01T00:00:00Z`),
    );

    const booking = bookings.find((b) => b.id === selected);
    const guestById = useMemo(
        () => new Map(guests.map((g) => [g.id, g])),
        [guests],
    );
    const propertyById = useMemo(
        () => new Map(properties.map((p) => [p.id, p])),
        [properties],
    );
    const guest = (id: string) => guestById.get(id);
    const property = (id: string) => propertyById.get(id);

    const filtered = useMemo(
        () =>
            bookings.filter((b) => {
                const guestName = guestById.get(b.guestId)?.name ?? "";
                const propertyName = propertyById.get(b.propertyId)?.name ?? "";
                const text = `${guestName} ${propertyName}`.toLowerCase();
                return (
                    text.includes(query.toLowerCase()) &&
                    (filter === "All statuses" || b.status === filter) &&
                    (propertyFilter === "All properties" ||
                        b.propertyId === propertyFilter)
                );
            }),
        [bookings, guestById, propertyById, query, filter, propertyFilter],
    );

    const year = month.getUTCFullYear(),
        m = month.getUTCMonth();
    const days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
    const first = (new Date(Date.UTC(year, m, 1)).getUTCDay() + 6) % 7;
    const cells = Array.from(
        { length: Math.ceil((days + first) / 7) * 7 },
        (_, i) => i - first + 1,
    );

    const move = (offset: number) =>
        setMonth(new Date(Date.UTC(year, m + offset, 1)));
    const goToday = () =>
        setMonth(new Date(`${today.slice(0, 7)}-01T00:00:00Z`));

    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pageRows = filtered.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize,
    );

    return (
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
                <div className="min-w-0">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.12em] text-primary">
                        Reservations
                    </p>
                    <h1 className="text-2xl font-semibold tracking-[-.045em] sm:text-3xl">
                        Bookings
                    </h1>
                    <p className="mt-1.5 text-[13px] text-muted-foreground sm:mt-2">
                        Keep track of every stay, from arrival to departure.
                    </p>
                </div>
                <Button
                    className="h-9 w-full shrink-0 px-3.5 sm:w-auto"
                    onClick={() => setBookingOpen(true)}
                >
                    <Plus data-icon="inline-start" /> New booking
                </Button>
            </div>

            <section className="panel min-w-0 overflow-hidden">
                <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                        <div className="relative w-full sm:w-60">
                            <input
                                aria-label="Search bookings"
                                placeholder="Search guest or property..."
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setPage(1);
                                }}
                                className="field w-full"
                            />
                        </div>
                        <select
                            aria-label="Filter property"
                            className="field w-full sm:w-40"
                            value={propertyFilter}
                            onChange={(e) => {
                                setPropertyFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option>All properties</option>
                            {properties.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                        <select
                            aria-label="Filter booking status"
                            className="field w-full sm:w-40"
                            value={filter}
                            onChange={(e) => {
                                setFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option>All statuses</option>
                            {statuses.map((s) => (
                                <option key={s}>{s}</option>
                            ))}
                        </select>
                    </div>

                    <div
                        className="flex w-full rounded-lg border border-border p-1 sm:w-auto sm:self-start lg:self-auto"
                        role="group"
                        aria-label="Booking view"
                    >
                        <button
                            onClick={() => setView("list")}
                            aria-pressed={view === "list"}
                            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium sm:flex-initial ${view === "list" ? "bg-accent text-primary" : "text-muted-foreground"}`}
                        >
                            <List size={15} /> List
                        </button>
                        <button
                            onClick={() => setView("calendar")}
                            aria-pressed={view === "calendar"}
                            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium sm:flex-initial ${view === "calendar" ? "bg-accent text-primary" : "text-muted-foreground"}`}
                        >
                            <CalendarDays size={15} /> Calendar
                        </button>
                    </div>
                </div>

                {view === "list" ? (
                    <>
                        <div className="table-wrap">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Guest</th>
                                        <th>Property</th>
                                        <th>Check-in</th>
                                        <th>Check-out</th>
                                        <th>Status</th>
                                        <th>Amount</th>
                                        <th>
                                            <span className="sr-only">
                                                Details
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pageRows.map((b) => (
                                        <tr key={b.id}>
                                            <td>
                                                <div className="flex items-center gap-2.5">
                                                    <Avatar
                                                        name={
                                                            guest(b.guestId)
                                                                ?.name ??
                                                            "Guest"
                                                        }
                                                    />
                                                    <div>
                                                        <p className="font-semibold">
                                                            {
                                                                guest(b.guestId)
                                                                    ?.name
                                                            }
                                                        </p>
                                                        <p className="mt-1 text-[11px] text-muted-foreground">
                                                            {
                                                                guest(b.guestId)
                                                                    ?.email
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {property(b.propertyId)?.name}
                                            </td>
                                            <td className="text-muted-foreground">
                                                {shortDate(b.checkIn)},{" "}
                                                {b.checkIn.slice(0, 4)}
                                            </td>
                                            <td className="text-muted-foreground">
                                                {shortDate(b.checkOut)},{" "}
                                                {b.checkOut.slice(0, 4)}
                                            </td>
                                            <td>
                                                <Status value={b.status} />
                                            </td>
                                            <td className="font-medium">
                                                {money(b.total)}
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() =>
                                                        setSelected(b.id)
                                                    }
                                                    className="whitespace-nowrap font-semibold text-primary"
                                                >
                                                    View details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {!filtered.length && (
                            <p className="p-8 text-center text-sm text-muted-foreground">
                                No bookings match your filters.
                            </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3.5 text-xs text-muted-foreground sm:px-5 sm:py-4">
                            <span>
                                Showing{" "}
                                {(safePage - 1) * pageSize +
                                    (filtered.length ? 1 : 0)}
                                –
                                {Math.min(safePage * pageSize, filtered.length)}{" "}
                                of {filtered.length} booking
                                {filtered.length === 1 ? "" : "s"}
                            </span>
                            {totalPages > 1 && (
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-xs"
                                        disabled={safePage <= 1}
                                        onClick={() =>
                                            setPage((p) => Math.max(1, p - 1))
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <span>
                                        Page {safePage} of {totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-xs"
                                        disabled={safePage >= totalPages}
                                        onClick={() =>
                                            setPage((p) =>
                                                Math.min(totalPages, p + 1),
                                            )
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="border-t border-border p-4">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-semibold">
                                {month.toLocaleDateString("en-GB", {
                                    month: "long",
                                    year: "numeric",
                                    timeZone: "UTC",
                                })}
                            </h2>
                            <div className="flex gap-1">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 px-3 text-xs"
                                    onClick={goToday}
                                >
                                    Today
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => move(-1)}
                                    aria-label="Previous month"
                                >
                                    <ChevronLeft />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => move(1)}
                                    aria-label="Next month"
                                >
                                    <ChevronRight />
                                </Button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <div className="min-w-[700px]">
                                <div className="grid grid-cols-7">
                                    {[
                                        "Mon",
                                        "Tue",
                                        "Wed",
                                        "Thu",
                                        "Fri",
                                        "Sat",
                                        "Sun",
                                    ].map((d) => (
                                        <div
                                            className="p-2 text-xs font-medium text-muted-foreground"
                                            key={d}
                                        >
                                            {d}
                                        </div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7 border-t border-l border-border">
                                    {cells.map((day, i) => {
                                        const date = `${year}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                                        const matches =
                                            day > 0 && day <= days
                                                ? filtered.filter(
                                                      (b) =>
                                                          b.checkIn <= date &&
                                                          b.checkOut > date,
                                                  )
                                                : [];
                                        return (
                                            <div
                                                key={i}
                                                className={`min-h-24 border-r border-b border-border p-2 ${day < 1 || day > days ? "bg-muted/50" : ""}`}
                                            >
                                                <span className="text-xs text-muted-foreground">
                                                    {day > 0 && day <= days
                                                        ? day
                                                        : ""}
                                                </span>
                                                <div className="mt-1 flex flex-col gap-1">
                                                    {matches.map((b) => (
                                                        <button
                                                            key={b.id}
                                                            onClick={() =>
                                                                setSelected(
                                                                    b.id,
                                                                )
                                                            }
                                                            className="truncate rounded bg-accent px-1.5 py-1 text-left text-[10px] font-medium text-primary"
                                                        >
                                                            {
                                                                guest(b.guestId)
                                                                    ?.name
                                                            }
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <Sheet
                open={!!booking}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelected(null);
                        setStatusError(null);
                    }
                }}
            >
                <SheetContent className="w-full overflow-y-auto sm:max-w-md">
                    <SheetHeader className="border-b border-border p-4 sm:p-6">
                        <SheetTitle className="text-xl font-semibold">
                            Booking details
                        </SheetTitle>
                        <SheetDescription>
                            Reservation information and status
                        </SheetDescription>
                    </SheetHeader>
                    {booking && (
                        <div className="flex flex-col gap-5 px-4 pb-6 sm:gap-6 sm:px-6">
                            <div className="flex min-w-0 items-center gap-3">
                                <Avatar
                                    name={
                                        guest(booking.guestId)?.name ?? "Guest"
                                    }
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">
                                        {guest(booking.guestId)?.name}
                                    </p>
                                    <p className="mt-1 truncate text-xs text-muted-foreground">
                                        {guest(booking.guestId)?.email}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3.5 rounded-lg bg-muted p-4 text-sm sm:gap-4">
                                <div className="flex items-start justify-between gap-4">
                                    <span className="shrink-0 text-muted-foreground">
                                        Property
                                    </span>
                                    <strong className="text-right">
                                        {property(booking.propertyId)?.name}
                                    </strong>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Check-in
                                    </span>
                                    <span>
                                        {shortDate(booking.checkIn)},{" "}
                                        {booking.checkIn.slice(0, 4)}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Check-out
                                    </span>
                                    <span>
                                        {shortDate(booking.checkOut)},{" "}
                                        {booking.checkOut.slice(0, 4)}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Length of stay
                                    </span>
                                    <span>
                                        {nightsBetween(
                                            booking.checkIn,
                                            booking.checkOut,
                                        )}{" "}
                                        nights
                                    </span>
                                </div>
                                <div className="flex justify-between gap-4 border-t border-border pt-3.5 sm:pt-4">
                                    <span className="text-muted-foreground">
                                        Total
                                    </span>
                                    <strong>{money(booking.total)}</strong>
                                </div>
                            </div>
                            <label className="flex flex-col gap-2">
                                <span className="label">Booking status</span>
                                <select
                                    className="field"
                                    value={booking.status}
                                    disabled={pending}
                                    onChange={(e) => {
                                        const next = e.target
                                            .value as BookingStatus;
                                        setStatusError(null);
                                        startTransition(async () => {
                                            const result =
                                                await updateBookingStatus(
                                                    booking.id,
                                                    statusToDb(next),
                                                );
                                            if (!result.success)
                                                setStatusError(
                                                    result.error ??
                                                        "Could not update the status.",
                                                );
                                        });
                                    }}
                                >
                                    {statuses.map((s) => (
                                        <option key={s}>{s}</option>
                                    ))}
                                </select>
                            </label>
                            {statusError && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {statusError}
                                </p>
                            )}
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}
