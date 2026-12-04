"use client";
import { createContext, useContext, useMemo, useState } from "react";
import type { ManagerData } from "@/lib/manager-data";

// Server data comes straight from props (single source of truth), so a
// revalidatePath() refresh updates every consumer. Only UI state lives here.
type Store = ManagerData & {
    bookingOpen: boolean;
    setBookingOpen: (open: boolean) => void;
};
const Context = createContext<Store | null>(null);
export function ManagerProvider({
    data,
    children,
}: {
    data: ManagerData;
    children: React.ReactNode;
}) {
    const [bookingOpen, setBookingOpen] = useState(false);
    const value = useMemo<Store>(
        () => ({ ...data, bookingOpen, setBookingOpen }),
        [data, bookingOpen],
    );
    return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useManager() {
    const value = useContext(Context);
    if (!value) throw new Error("Manager provider is missing");
    return value;
}
