"use client";
import { useState, useTransition } from "react";
import { House, Mail, MapPin, Pencil, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { createGuest, deleteGuest, updateGuest } from "@/actions/guests";
import {
    createProperty,
    deleteProperty,
    updateProperty,
} from "@/actions/properties";
import type {
    GuestInput,
    PropertyInput,
} from "@/lib/validations/booking.schema";
import { DEMO_TODAY, Guest, money, Property } from "@/lib/manager-data";
import { Avatar, Status } from "./dashboard";
import { useManager } from "./store";
const emptyProperty: Property = {
    id: "",
    name: "",
    address: "",
    rate: 0,
    maxGuests: 1,
    code: "",
};
const emptyGuest: Guest = {
    id: "",
    name: "",
    email: "",
    phone: "",
    nationality: "",
    documentId: "",
};
export function PropertiesView() {
    const { properties, bookings } = useManager();
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<Property>(emptyProperty);
    const [query, setQuery] = useState("");
    const editing = !!form.id;
    function openForm(next: Property) {
        setForm(next);
        setError(null);
        setOpen(true);
    }
    function save(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        const input: PropertyInput = {
            name: form.name,
            address: form.address,
            nightly_rate: form.rate,
            max_guests: form.maxGuests,
        };
        startTransition(async () => {
            const result = editing
                ? await updateProperty(form.id, input)
                : await createProperty(input);
            if (!result.success) {
                setError(result.error ?? "Could not save the property.");
                return;
            }
            setOpen(false);
        });
    }
    function remove(p: Property) {
        if (!window.confirm(`Delete ${p.name}?`)) return;
        setError(null);
        setDeletingId(p.id);
        startTransition(async () => {
            const result = await deleteProperty(p.id);
            setDeletingId(null);
            if (!result.success)
                setError(result.error ?? "Could not delete the property.");
        });
    }
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.12em] text-primary">
                        Your portfolio
                    </p>
                    <h1 className="text-3xl font-semibold tracking-[-.045em]">
                        Properties
                    </h1>
                    <p className="mt-2 text-[13px] text-muted-foreground">
                        All your spaces, thoughtfully organized in one place.
                    </p>
                </div>
                <Button
                    className="h-9 px-3.5"
                    onClick={() => openForm(emptyProperty)}
                >
                    <Plus data-icon="inline-start" /> Add property
                </Button>
            </div>
            {error && !open && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">
                    All properties{" "}
                    <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-xs text-primary">
                        {properties.length}
                    </span>
                </p>
                <div className="relative">
                    <input
                        className="field w-52"
                        aria-label="Search properties"
                        placeholder="Search properties..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {properties
                    .filter((p) =>
                        `${p.name} ${p.address}`
                            .toLowerCase()
                            .includes(query.toLowerCase()),
                    )
                    .map((p, i) => {
                        const occupied = bookings.some(
                            (b) =>
                                b.propertyId === p.id &&
                                b.status !== "Cancelled" &&
                                b.checkIn <= DEMO_TODAY &&
                                b.checkOut > DEMO_TODAY,
                        );
                        return (
                            <article
                                key={p.id}
                                className="panel overflow-hidden"
                            >
                                <div
                                    className={`flex h-28 items-center justify-center ${i % 2 ? "bg-[#f2f0e9] text-[#9c8f74]" : "bg-[#e8f0e9] text-[#72977c]"}`}
                                >
                                    <House size={38} strokeWidth={1} />
                                </div>
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h2 className="text-[15px] font-semibold">
                                                {p.name}
                                            </h2>
                                            <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                                                <MapPin size={13} />
                                                {p.address}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {
                                                    bookings.filter(
                                                        (b) =>
                                                            b.propertyId ===
                                                                p.id &&
                                                            b.status !==
                                                                "Cancelled" &&
                                                            b.status !==
                                                                "Checked Out",
                                                    ).length
                                                }{" "}
                                                active bookings
                                            </p>
                                        </div>
                                        <Status
                                            value={
                                                occupied
                                                    ? "Occupied"
                                                    : "Available"
                                            }
                                        />
                                    </div>
                                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                                        <div className="flex gap-5">
                                            <div>
                                                <p className="text-[11px] text-muted-foreground">
                                                    Nightly rate
                                                </p>
                                                <p className="mt-1 text-sm font-semibold">
                                                    {money(p.rate)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-muted-foreground">
                                                    Guests
                                                </p>
                                                <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                                                    <Users size={13} />
                                                    {p.maxGuests}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => openForm(p)}
                                            >
                                                <Pencil data-icon="inline-start" />{" "}
                                                Edit
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                disabled={pending}
                                                onClick={() => remove(p)}
                                            >
                                                {deletingId === p.id
                                                    ? "Deleting…"
                                                    : "Delete"}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="p-6 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold">
                            {editing ? "Edit property" : "Add property"}
                        </DialogTitle>
                        <DialogDescription>
                            Keep your property details up to date.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={save} className="mt-2 flex flex-col gap-4">
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Property name</span>
                            <input
                                required
                                className="field"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                            />
                        </label>
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Address</span>
                            <input
                                required
                                className="field"
                                value={form.address}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        address: e.target.value,
                                    })
                                }
                            />
                        </label>
                        {error && open && (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1.5">
                                <span className="label">Nightly rate (€)</span>
                                <input
                                    required
                                    min="1"
                                    type="number"
                                    className="field"
                                    value={form.rate || ""}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            rate: Number(e.target.value),
                                        })
                                    }
                                />
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="label">Maximum guests</span>
                                <input
                                    required
                                    min="1"
                                    type="number"
                                    className="field"
                                    value={form.maxGuests}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            maxGuests: Number(e.target.value),
                                        })
                                    }
                                />
                            </label>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={pending}>
                                {pending
                                    ? "Saving…"
                                    : editing
                                      ? "Save changes"
                                      : "Add property"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
export function GuestsView() {
    const { guests, bookings } = useManager();
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<Guest>(emptyGuest);
    const [query, setQuery] = useState("");
    const editing = !!form.id;
    function openForm(next: Guest) {
        setForm(next);
        setError(null);
        setOpen(true);
    }
    function save(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        const input: GuestInput = {
            name: form.name,
            email: form.email,
            phone: form.phone,
            nationality: form.nationality,
            document_id: form.documentId,
        };
        startTransition(async () => {
            const result = editing
                ? await updateGuest(form.id, input)
                : await createGuest(input);
            if (!result.success) {
                setError(result.error ?? "Could not save the guest.");
                return;
            }
            setOpen(false);
        });
    }
    function remove(g: Guest) {
        if (!window.confirm(`Delete ${g.name}?`)) return;
        setError(null);
        setDeletingId(g.id);
        startTransition(async () => {
            const result = await deleteGuest(g.id);
            setDeletingId(null);
            if (!result.success)
                setError(result.error ?? "Could not delete the guest.");
        });
    }
    const filtered = guests.filter((g) =>
        `${g.name} ${g.email} ${g.phone}`
            .toLowerCase()
            .includes(query.toLowerCase()),
    );
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.12em] text-primary">
                        Your people
                    </p>
                    <h1 className="text-3xl font-semibold tracking-[-.045em]">
                        Guests
                    </h1>
                    <p className="mt-2 text-[13px] text-muted-foreground">
                        A little black book of everyone you&apos;ve hosted.
                    </p>
                </div>
                <Button
                    className="h-9 px-3.5"
                    onClick={() => openForm(emptyGuest)}
                >
                    <Plus data-icon="inline-start" /> Add guest
                </Button>
            </div>
            <section className="panel overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                        <h2 className="text-[15px] font-semibold">
                            Guest directory
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {guests.length} guests in your workspace
                        </p>
                    </div>
                    <div className="relative">
                        <input
                            className="field w-56"
                            aria-label="Search guests"
                            placeholder="Search guests..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                </div>
                {error && !open && (
                    <p
                        role="alert"
                        className="px-5 pb-3 text-sm text-destructive"
                    >
                        {error}
                    </p>
                )}
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Guest</th>
                                <th>Phone</th>
                                <th>Nationality</th>
                                <th>Document ID</th>
                                <th>Bookings</th>
                                <th>
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((g) => (
                                <tr key={g.id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <Avatar name={g.name} />
                                            <div>
                                                <p className="font-semibold">
                                                    {g.name}
                                                </p>
                                                <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                                                    <Mail size={11} />
                                                    {g.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="text-muted-foreground">
                                        {g.phone || "—"}
                                    </td>
                                    <td>{g.nationality || "—"}</td>
                                    <td className="text-muted-foreground">
                                        {g.documentId
                                            ? `•••• ${g.documentId}`
                                            : "—"}
                                    </td>
                                    <td>
                                        {
                                            bookings.filter(
                                                (b) => b.guestId === g.id,
                                            ).length
                                        }
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => openForm(g)}
                                            className="font-semibold text-primary"
                                        >
                                            Edit guest
                                        </button>
                                        <button
                                            disabled={pending}
                                            onClick={() => remove(g)}
                                            className="ml-4 font-semibold text-destructive disabled:opacity-50"
                                        >
                                            {deletingId === g.id
                                                ? "Deleting…"
                                                : "Delete"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {!filtered.length && (
                    <p className="p-8 text-center text-sm text-muted-foreground">
                        No guests match your search.
                    </p>
                )}
                <div className="border-t border-border px-5 py-4 text-xs text-muted-foreground">
                    Showing {filtered.length} guest
                    {filtered.length === 1 ? "" : "s"}
                </div>
            </section>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold">
                            {editing ? "Edit guest" : "Add guest"}
                        </DialogTitle>
                        <DialogDescription>
                            Contact details for your guest directory.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={save} className="mt-2 flex flex-col gap-4">
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Full name</span>
                            <input
                                required
                                className="field"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                            />
                        </label>
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Email address</span>
                            <input
                                required
                                type="email"
                                className="field"
                                value={form.email}
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                            />
                        </label>
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Phone number</span>
                            <input
                                type="tel"
                                className="field"
                                value={form.phone}
                                onChange={(e) =>
                                    setForm({ ...form, phone: e.target.value })
                                }
                            />
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1.5">
                                <span className="label">Nationality</span>
                                <input
                                    className="field"
                                    value={form.nationality}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            nationality: e.target.value,
                                        })
                                    }
                                />
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="label">
                                    Document ID (last 4)
                                </span>
                                <input
                                    maxLength={4}
                                    className="field"
                                    value={form.documentId}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            documentId: e.target.value,
                                        })
                                    }
                                />
                            </label>
                        </div>
                        {error && open && (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                        )}
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={pending}>
                                {pending
                                    ? "Saving…"
                                    : editing
                                      ? "Save changes"
                                      : "Add guest"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
