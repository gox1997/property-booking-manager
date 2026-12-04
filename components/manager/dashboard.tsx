"use client";
import Link from "next/link";
import {
    ArrowDownLeft,
    ArrowRight,
    ArrowUpRight,
    CalendarCheck2,
    CircleDollarSign,
    Clock3,
    House,
    KeyRound,
    Plus,
    UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DEMO_TODAY,
    initials,
    money,
    nightsBetween,
    shortDate,
} from "@/lib/manager-data";
import { useManager } from "./store";

export function Status({ value }: { value: string }) {
    return (
        <span
            className={`status status-${value.toLowerCase().replaceAll(" ", "-")}`}
        >
            {value}
        </span>
    );
}
export function Avatar({ name }: { name: string }) {
    return (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e8f0e9] text-[11px] font-semibold text-primary">
            {initials(name)}
        </span>
    );
}
export function Dashboard() {
    // 1. Destructure the new real-time values from the store
    const {
        bookings,
        properties,
        guests,
        setBookingOpen,
        today,
        todayFormatted,
        currentMonth,
        firstName,
    } = useManager();

    // 2. Filter dynamically against the real `today` and `currentMonth`
    const active = bookings.filter((b) => b.status !== "Cancelled");
    const arrivals = active.filter((b) => b.checkIn === today);
    const departures = active.filter((b) => b.checkOut === today);
    const occupied = properties.filter((p) =>
        active.some(
            (b) =>
                b.propertyId === p.id &&
                b.checkIn <= today &&
                b.checkOut > today,
        ),
    );

    const recent = active.slice(0, 5);
    const getGuest = (id: string) => guests.find((g) => g.id === id);
    const getProperty = (id: string) => properties.find((p) => p.id === id);

    // 3. Time-aware greeting
    const hour = new Date().getHours();
    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 18
              ? "Good afternoon"
              : "Good evening";

    const stats = [
        {
            label: "Monthly confirmed revenue",
            value: money(
                bookings
                    .filter(
                        (b) =>
                            b.status === "Confirmed" &&
                            b.checkIn.startsWith(currentMonth),
                    )
                    .reduce((sum, b) => sum + b.total, 0),
            ),
            sub: "Confirmed bookings this month",
            icon: CircleDollarSign,
        },
        {
            label: "Today's check-ins",
            value: arrivals.length,
            sub: "Arrivals expected today",
            icon: ArrowDownLeft,
        },
        {
            label: "Today's check-outs",
            value: departures.length,
            sub: "Departures expected today",
            icon: ArrowUpRight,
        },
        {
            label: "Occupancy rate",
            value: `${properties.length ? Math.round((occupied.length / properties.length) * 100) : 0}%`,
            sub: `${occupied.length} of ${properties.length} properties occupied`,
            icon: CalendarCheck2,
        },
    ];
    return (
        <div className="flex flex-col gap-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    {/* 4. Real formatted date, removed "Demo date" */}
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-primary" />{" "}
                        {todayFormatted.toUpperCase()}
                    </div>
                    {/* 5. Time-aware greeting with real firstName */}
                    <h1 className="text-balance text-3xl font-semibold tracking-[-.045em] md:text-[32px]">
                        {greeting}, {firstName}{" "}
                        <span className="text-primary">.</span>
                    </h1>
                    <p className="mt-2 text-[13px] text-muted-foreground">
                        Here&apos;s what&apos;s happening across your properties
                        today.
                    </p>
                </div>
                <Button
                    variant="outline"
                    className="h-9 px-3.5"
                    onClick={() => setBookingOpen(true)}
                >
                    <Plus data-icon="inline-start" /> Add booking
                </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(({ label, value, sub, icon: Icon }) => (
                    <div className="panel p-5" key={label}>
                        <div className="flex items-start justify-between">
                            <span className="text-[12px] font-medium text-muted-foreground">
                                {label}
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                                <Icon size={17} strokeWidth={1.8} />
                            </span>
                        </div>
                        <div className="mt-3 text-[27px] font-semibold tracking-tighter">
                            {value}
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                            {sub}
                        </p>
                    </div>
                ))}
            </div>
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(290px,1fr)]">
                <div className="flex flex-col gap-5">
                    <section className="panel overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-5">
                            <div>
                                <h2 className="text-[15px] font-semibold">
                                    Recent bookings
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    A quick look at your latest reservations
                                </p>
                            </div>
                            <Link
                                href="/bookings"
                                className="flex items-center gap-1.5 text-xs font-semibold text-primary"
                            >
                                View all <ArrowRight size={14} />
                            </Link>
                        </div>
                        <div className="table-wrap">
                            <table className="data-table overview-table">
                                <thead>
                                    <tr>
                                        <th>Guest</th>
                                        <th>Property</th>
                                        <th>Dates</th>
                                        <th>Nights</th>
                                        <th>Status</th>
                                        <th className="text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recent.map((b) => {
                                        const guest = getGuest(b.guestId);
                                        return (
                                            <tr key={b.id}>
                                                <td>
                                                    <div className="flex items-center gap-2.5">
                                                        <Avatar
                                                            name={
                                                                guest?.name ??
                                                                "Guest"
                                                            }
                                                        />
                                                        <span className="font-medium">
                                                            {guest?.name ??
                                                                "Unknown guest"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="text-muted-foreground">
                                                    {
                                                        getProperty(
                                                            b.propertyId,
                                                        )?.name
                                                    }
                                                </td>
                                                <td className="text-muted-foreground">
                                                    {shortDate(b.checkIn)} –{" "}
                                                    {shortDate(b.checkOut)}
                                                </td>
                                                <td>
                                                    {nightsBetween(
                                                        b.checkIn,
                                                        b.checkOut,
                                                    )}
                                                </td>
                                                <td>
                                                    <Status value={b.status} />
                                                </td>
                                                <td className="text-right font-medium">
                                                    {money(b.total)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
                            Showing {recent.length} of {active.length} bookings
                        </div>
                    </section>
                    <section className="panel p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-[15px] font-semibold">
                                    Your properties
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    At a glance
                                </p>
                            </div>
                            <Link
                                href="/properties"
                                className="flex items-center gap-1.5 text-xs font-semibold text-primary"
                            >
                                View properties <ArrowRight size={14} />
                            </Link>
                        </div>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {properties.slice(0, 4).map((p, i) => {
                                const isOccupied = occupied.some(
                                    (o) => o.id === p.id,
                                );
                                return (
                                    <div
                                        key={p.id}
                                        className="flex items-center gap-3 rounded-lg border border-border p-3"
                                    >
                                        <div
                                            className={`flex size-11 items-center justify-center rounded-md text-xs font-semibold ${i % 2 ? "bg-[#f3efe5] text-[#927d58]" : "bg-[#e9f0e9] text-primary"}`}
                                        >
                                            <House size={18} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold">
                                                {p.name}
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                {money(p.rate)} / night · Next:{" "}
                                                {active
                                                    .filter(
                                                        (b) =>
                                                            b.propertyId ===
                                                                p.id &&
                                                            b.checkIn >
                                                                DEMO_TODAY,
                                                    )
                                                    .sort((a, b) =>
                                                        a.checkIn.localeCompare(
                                                            b.checkIn,
                                                        ),
                                                    )[0]
                                                    ? shortDate(
                                                          active
                                                              .filter(
                                                                  (b) =>
                                                                      b.propertyId ===
                                                                          p.id &&
                                                                      b.checkIn >
                                                                          DEMO_TODAY,
                                                              )
                                                              .sort((a, b) =>
                                                                  a.checkIn.localeCompare(
                                                                      b.checkIn,
                                                                  ),
                                                              )[0].checkIn,
                                                      )
                                                    : "—"}
                                            </p>
                                        </div>
                                        <Status
                                            value={
                                                isOccupied
                                                    ? "Occupied"
                                                    : "Available"
                                            }
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>
                <div className="flex flex-col gap-5">
                    <section className="panel p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-[15px] font-semibold">
                                    Today&apos;s activity
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Monday, June 15
                                </p>
                            </div>
                            <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <Clock3 size={17} />
                            </span>
                        </div>
                        <div className="mt-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.1em] text-muted-foreground">
                            <ArrowDownLeft size={15} className="text-primary" />{" "}
                            Check-ins{" "}
                            <span className="rounded-full bg-muted px-2 py-0.5">
                                {arrivals.length}
                            </span>
                        </div>
                        <div className="mt-2">
                            {arrivals.length ? (
                                arrivals.map((b) => (
                                    <div
                                        key={b.id}
                                        className="flex items-center gap-3 border-b border-border py-3"
                                    >
                                        <Avatar
                                            name={
                                                getGuest(b.guestId)?.name ??
                                                "Guest"
                                            }
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold">
                                                {getGuest(b.guestId)?.name}
                                            </p>
                                            <p className="mt-1 truncate text-[11px] text-muted-foreground">
                                                {
                                                    getProperty(b.propertyId)
                                                        ?.name
                                                }
                                            </p>
                                        </div>
                                        <span className="text-[11px] text-muted-foreground">
                                            Today
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="py-3 text-xs text-muted-foreground">
                                    No arrivals today.
                                </p>
                            )}
                        </div>
                        <div className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.1em] text-muted-foreground">
                            <ArrowUpRight
                                size={15}
                                className="text-[#b68b49]"
                            />{" "}
                            Check-outs{" "}
                            <span className="rounded-full bg-muted px-2 py-0.5">
                                {departures.length}
                            </span>
                        </div>
                        <div className="mt-2">
                            {departures.length ? (
                                departures.map((b) => (
                                    <div
                                        key={b.id}
                                        className="flex items-center gap-3 py-3"
                                    >
                                        <Avatar
                                            name={
                                                getGuest(b.guestId)?.name ??
                                                "Guest"
                                            }
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold">
                                                {getGuest(b.guestId)?.name}
                                            </p>
                                            <p className="mt-1 truncate text-[11px] text-muted-foreground">
                                                {
                                                    getProperty(b.propertyId)
                                                        ?.name
                                                }
                                            </p>
                                        </div>
                                        <span className="text-[11px] text-muted-foreground">
                                            Today
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="py-3 text-xs text-muted-foreground">
                                    No departures today.
                                </p>
                            )}
                        </div>
                    </section>
                    <div className="rounded-xl bg-[#e9f1eb] p-5 text-[#2a5140]">
                        <div className="flex items-center gap-2">
                            <KeyRound size={17} />
                            <span className="text-xs font-semibold">
                                Made for better hosting
                            </span>
                        </div>
                        <p className="mt-3 text-sm font-medium leading-6">
                            A calmer way to keep everything in its place.
                        </p>
                        <p className="mt-2 text-xs leading-5 text-[#668172]">
                            Your properties, guests, and bookings — together at
                            last.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
