"use client";
import { useState, useTransition } from "react";
import { createBooking } from "@/actions/bookings";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { statusToDb } from "@/lib/data/mappers";
import { money, nightsBetween } from "@/lib/manager-data";
import { useManager } from "./store";

type NewStatus = "Confirmed" | "Pending";
const isoDay = (offsetDays: number) =>
    new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export function BookingDialog() {
    const { properties, guests, bookingOpen, setBookingOpen } = useManager();
    const [propertyId, setPropertyId] = useState("");
    const [guestId, setGuestId] = useState("");
    const [checkIn, setCheckIn] = useState(() => isoDay(0));
    const [checkOut, setCheckOut] = useState(() => isoDay(2));
    const [status, setStatus] = useState<NewStatus>("Confirmed");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    // Display-only estimate; the server recomputes the real total.
    const property = properties.find((p) => p.id === propertyId);
    const nights = nightsBetween(checkIn, checkOut);
    const total = property && nights > 0 ? property.rate * nights : 0;

    function close(open: boolean) {
        setBookingOpen(open);
        if (!open) setError("");
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        startTransition(async () => {
            const result = await createBooking({
                property_id: propertyId,
                guest_id: guestId,
                check_in: checkIn,
                check_out: checkOut,
                status: statusToDb(status),
                notes,
            });
            if (!result.success) {
                setError(result.error ?? "Could not create the booking.");
                return;
            }
            setBookingOpen(false);
            setPropertyId("");
            setGuestId("");
            setNotes("");
        });
    }

    return (
        <Dialog open={bookingOpen} onOpenChange={close}>
            <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Create a booking
                    </DialogTitle>
                    <DialogDescription>
                        Add a reservation to your workspace.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="mt-2 flex flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Property</span>
                        <select
                            className="field"
                            value={propertyId}
                            onChange={(e) => setPropertyId(e.target.value)}
                            required
                        >
                            <option value="">Select a property</option>
                            {properties.map((p) => (
                                <option value={p.id} key={p.id}>
                                    {p.name} · {money(p.rate)}/night
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Guest</span>
                        <select
                            className="field"
                            value={guestId}
                            onChange={(e) => setGuestId(e.target.value)}
                            required
                        >
                            <option value="">Select a guest</option>
                            {guests.map((g) => (
                                <option value={g.id} key={g.id}>
                                    {g.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Check-in</span>
                            <input
                                className="field"
                                type="date"
                                value={checkIn}
                                onChange={(e) => setCheckIn(e.target.value)}
                                required
                            />
                        </label>
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Check-out</span>
                            <input
                                className="field"
                                type="date"
                                value={checkOut}
                                onChange={(e) => setCheckOut(e.target.value)}
                                required
                            />
                        </label>
                    </div>
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Status</span>
                        <select
                            className="field"
                            value={status}
                            onChange={(e) =>
                                setStatus(e.target.value as NewStatus)
                            }
                        >
                            <option>Confirmed</option>
                            <option>Pending</option>
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Notes</span>
                        <textarea
                            className="field min-h-20 py-2"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Anything to remember about this stay"
                        />
                    </label>
                    <div className="flex justify-between rounded-lg bg-muted p-3 text-sm">
                        <span className="text-muted-foreground">
                            {nights > 0
                                ? `${nights} night${nights === 1 ? "" : "s"}`
                                : "Select your dates"}
                        </span>
                        <strong>{money(total)}</strong>
                    </div>
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => close(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={pending}>
                            {pending ? "Creating…" : "Create booking"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
