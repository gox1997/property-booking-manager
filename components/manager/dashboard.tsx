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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials, money, nightsBetween, shortDate } from "@/lib/manager-data";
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
    const {
        bookings,
        properties,
        guests,
        setBookingOpen,
        today,
        todayFormatted,
        currentMonth,
        now,
        firstName,
    } = useManager();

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

    const hour = Number(now.slice(11, 13));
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
        <div className="flex min-w-0 flex-col gap-5 sm:gap-7">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
                <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                        <span className="truncate">
                            {todayFormatted.toUpperCase()}
                        </span>
                    </div>
                    <h1 className="text-balance text-2xl font-semibold tracking-[-.045em] sm:text-3xl md:text-[32px]">
                        {greeting}, {firstName}
                        <span className="text-primary">.</span>
                    </h1>
                    <p className="mt-1.5 text-[13px] text-muted-foreground sm:mt-2">
                        Here&apos;s what&apos;s happening across your properties
                        today.
                    </p>
                </div>
                <Button
                    variant="outline"
                    className="h-9 w-full shrink-0 px-3.5 sm:w-auto"
                    onClick={() => setBookingOpen(true)}
                >
                    <Plus data-icon="inline-start" /> Add booking
                </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(({ label, value, sub, icon: Icon }) => (
                    <div className="panel min-w-0 p-4 sm:p-5" key={label}>
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-[12px] font-medium text-muted-foreground">
                                {label}
                            </span>
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary sm:size-9">
                                <Icon size={17} strokeWidth={1.8} />
                            </span>
                        </div>
                        <div className="mt-3 truncate text-2xl font-semibold tracking-tighter sm:text-[27px]">
                            {value}
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                            {sub}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(290px,1fr)]">
                <div className="flex min-w-0 flex-col gap-5">
                    <section className="panel min-w-0 overflow-hidden">
                        <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5">
                            <div className="min-w-0">
                                <h2 className="text-[15px] font-semibold">
                                    Recent bookings
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    A quick look at your latest reservations
                                </p>
                            </div>
                            <Link
                                href="/bookings"
                                className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary"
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
                        <div className="border-t border-border px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
                            Showing {recent.length} of {active.length} bookings
                        </div>
                    </section>

                    <section className="panel min-w-0 p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <h2 className="text-[15px] font-semibold">
                                    Your properties
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    At a glance
                                </p>
                            </div>
                            <Link
                                href="/properties"
                                className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary"
                            >
                                View properties <ArrowRight size={14} />
                            </Link>
                        </div>
                        <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2">
                            {properties.slice(0, 4).map((p, i) => {
                                const isOccupied = occupied.some(
                                    (o) => o.id === p.id,
                                );
                                return (
                                    <div
                                        key={p.id}
                                        className="flex min-w-0 flex-wrap items-center gap-3 rounded-lg border border-border p-3 sm:flex-nowrap"
                                    >
                                        <div
                                            className={`flex size-10 shrink-0 items-center justify-center rounded-md text-xs font-semibold sm:size-11 ${i % 2 ? "bg-[#f3efe5] text-[#927d58]" : "bg-[#e9f0e9] text-primary"}`}
                                        >
                                            <House size={18} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold">
                                                {p.name}
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-foreground">
                                                {money(p.rate)} / night · Next:{" "}
                                                {(() => {
                                                    const nextCheckIn = active
                                                        .filter(
                                                            (b) =>
                                                                b.propertyId ===
                                                                    p.id &&
                                                                b.checkIn >
                                                                    today,
                                                        )
                                                        .map((b) => b.checkIn)
                                                        .sort()[0];
                                                    return nextCheckIn
                                                        ? shortDate(nextCheckIn)
                                                        : "—";
                                                })()}
                                            </p>
                                        </div>
                                        <div className="shrink-0">
                                            <Status
                                                value={
                                                    isOccupied
                                                        ? "Occupied"
                                                        : "Available"
                                                }
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                <div className="flex min-w-0 flex-col gap-5">
                    <section className="panel min-w-0 p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                                <h2 className="text-[15px] font-semibold">
                                    Today&apos;s activity
                                </h2>
                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                    {todayFormatted}
                                </p>
                            </div>
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <Clock3 size={17} />
                            </span>
                        </div>

                        <div className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.1em] text-muted-foreground sm:mt-6">
                            <ArrowDownLeft
                                size={15}
                                className="shrink-0 text-primary"
                            />
                            <span>Check-ins</span>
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
                                        <span className="shrink-0 text-[11px] text-muted-foreground">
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
                                className="shrink-0 text-[#b68b49]"
                            />
                            <span>Check-outs</span>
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
                                        <span className="shrink-0 text-[11px] text-muted-foreground">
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

                    <div className="rounded-xl bg-[#e9f1eb] p-4 text-[#2a5140] sm:p-5">
                        <div className="flex items-center gap-2">
                            <KeyRound size={17} className="shrink-0" />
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
