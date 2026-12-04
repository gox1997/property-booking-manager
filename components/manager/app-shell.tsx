"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3,
    CalendarDays,
    CircleHelp,
    House,
    LayoutDashboard,
    LogOut,
    Menu,
    Plus,
    Sparkles,
    Users,
    X,
} from "lucide-react";
import { useState } from "react";
import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { useManager } from "./store";
import { BookingDialog } from "./booking-dialog";

const nav = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Bookings", href: "/bookings", icon: CalendarDays },
    { label: "Properties", href: "/properties", icon: House },
    { label: "Guests", href: "/guests", icon: Users },
];
function Logo() {
    return (
        <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-xl font-bold tracking-[-.05em] text-foreground"
        >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <House size={18} strokeWidth={2.4} />
            </span>
            havenly<span className="text-primary">.</span>
        </Link>
    );
}
export function AppShell({ children }: { children: React.ReactNode }) {
    const path = usePathname();
    const [menu, setMenu] = useState(false);
    const { setBookingOpen, userEmail } = useManager();
    return (
        <div className="min-h-screen lg:flex">
            <aside
                className={`${menu ? "flex" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-border bg-card px-5 py-7 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0`}
            >
                <div className="flex items-center justify-between">
                    <Logo />
                    <button
                        className="lg:hidden"
                        onClick={() => setMenu(false)}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="mt-11 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">
                    Workspace
                </div>
                <nav
                    aria-label="Main navigation"
                    className="mt-3 flex flex-col gap-1"
                >
                    {nav.map(({ label, href, icon: Icon }) => {
                        const active =
                            path === href ||
                            (path === "/" && href === "/dashboard");
                        return (
                            <Link
                                key={href}
                                href={href}
                                onClick={() => setMenu(false)}
                                className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                                aria-current={active ? "page" : undefined}
                            >
                                <Icon size={17} strokeWidth={1.8} />
                                {label}
                                {active && (
                                    <span className="ml-auto size-1.5 rounded-full bg-primary" />
                                )}
                            </Link>
                        );
                    })}
                </nav>
                <div className="mt-9 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">
                    Your workspace
                </div>
                <div className="mt-4 flex items-center gap-3 px-3 text-[13px] text-muted-foreground">
                    <BarChart3 size={17} /> Performance{" "}
                    <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px]">
                        Soon
                    </span>
                </div>
                <div className="mt-auto pt-8">
                    <div className="rounded-lg bg-accent p-4">
                        <div className="flex size-8 items-center justify-center rounded-md bg-card text-primary">
                            <Sparkles size={16} />
                        </div>
                        <p className="mt-3 text-[13px] font-semibold">
                            A little more peace of mind.
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Everything you need to host, all in one place.
                        </p>
                    </div>
                    <div className="mt-6 flex items-center gap-2.5 border-t border-border pt-5">
                        <div className="flex size-9 items-center justify-center rounded-full bg-[#e5eee7] text-xs font-semibold text-primary">
                            {(userEmail ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold">
                                {userEmail ?? "Signed in"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                Property manager
                            </p>
                        </div>
                        <form action={signOut}>
                            <button
                                type="submit"
                                aria-label="Sign out"
                                title="Sign out"
                                className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                                <LogOut size={15} />
                            </button>
                        </form>
                    </div>
                </div>
            </aside>
            {menu && (
                <button
                    aria-label="Close navigation"
                    onClick={() => setMenu(false)}
                    className="fixed inset-0 z-30 bg-black/30 lg:hidden"
                />
            )}
            <div className="min-w-0 flex-1">
                <header className="flex h-16 items-center justify-between border-b border-border bg-card px-5 md:px-9">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setMenu(true)}
                            className="lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu size={20} />
                        </button>
                        <span className="text-[13px] text-muted-foreground">
                            Workspace
                        </span>
                        <span className="text-border">/</span>
                        <span className="text-[13px] font-medium">
                            {nav.find((n) => n.href === path)?.label ??
                                "Overview"}
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="hidden text-xs text-muted-foreground sm:block">
                            Demo workspace
                        </span>
                        <CircleHelp
                            size={18}
                            className="hidden text-muted-foreground sm:block"
                        />
                        <Button
                            onClick={() => setBookingOpen(true)}
                            className="h-9 px-3.5"
                        >
                            <Plus data-icon="inline-start" /> New booking
                        </Button>
                    </div>
                </header>
                <main className="mx-auto max-w-[1500px] px-5 py-7 md:px-9 md:py-9">
                    {children}
                </main>
            </div>
            <BookingDialog />
        </div>
    );
}
