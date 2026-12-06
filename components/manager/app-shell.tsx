"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3,
    CalendarDays,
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
            className="flex items-center gap-2.5 text-lg font-bold tracking-[-.05em] text-foreground"
        >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <House size={17} strokeWidth={2.4} />
            </span>
            ProManage
        </Link>
    );
}

export function AppShell({ children }: { children: React.ReactNode }) {
    const path = usePathname();
    const [menu, setMenu] = useState(false);
    const { setBookingOpen, fullName } = useManager();

    return (
        <div className="min-h-dvh lg:flex">
            <aside
                className={`${
                    menu ? "flex" : "hidden"
                } fixed top-2 left-2 z-40 max-h-[calc(100dvh-1rem)] w-[min(17rem,calc(100vw-1rem))] flex-col overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-xl lg:static lg:top-0 lg:left-0 lg:flex lg:max-h-none lg:min-h-dvh lg:w-60 lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-r lg:border-b-0 lg:border-l-0 lg:p-5 lg:shadow-none`}
            >
                <div className="flex items-center justify-between">
                    <Logo />
                    <button
                        type="button"
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
                        onClick={() => setMenu(false)}
                        aria-label="Close navigation"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mt-5 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground lg:mt-8">
                    Workspace
                </div>
                <nav
                    aria-label="Main navigation"
                    className="mt-2 flex flex-col gap-1"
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
                                className={`flex h-9 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                                    active
                                        ? "bg-accent text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                                aria-current={active ? "page" : undefined}
                            >
                                <Icon size={16} strokeWidth={1.8} />
                                {label}
                                {active && (
                                    <span className="ml-auto size-1.5 rounded-full bg-primary" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-5 text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground lg:mt-7">
                    Your workspace
                </div>
                <div className="mt-2 flex h-9 items-center gap-3 rounded-lg px-3 text-[13px] text-muted-foreground">
                    <BarChart3 size={16} />
                    <span>Performance</span>
                    <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px]">
                        Soon
                    </span>
                </div>

                <div className="mt-5 lg:mt-auto lg:pt-6">
                    <div className="rounded-lg bg-accent p-3.5">
                        <div className="flex size-7 items-center justify-center rounded-md bg-card text-primary">
                            <Sparkles size={15} />
                        </div>
                        <p className="mt-2.5 text-[13px] font-semibold leading-snug">
                            A little more peace of mind.
                        </p>
                        <p className="mt-1 text-xs leading-4 text-muted-foreground">
                            Everything you need to host, all in one place.
                        </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2.5 border-t border-border pt-3.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e5eee7] text-xs font-semibold text-primary">
                            {(fullName ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold">
                                {fullName ?? "Signed in"}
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
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMenu(false)}
                    className="fixed inset-0 z-30 bg-black/30 lg:hidden"
                />
            )}

            <div className="min-w-0 flex-1">
                <header className="flex h-16 items-center justify-between gap-2 border-b border-border bg-card px-4 sm:px-6 lg:px-9">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setMenu(true)}
                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu size={20} />
                        </button>
                        <span className="hidden text-[13px] text-muted-foreground sm:inline">
                            Workspace
                        </span>
                        <span className="hidden text-border sm:inline">/</span>
                        <span className="truncate text-[13px] font-medium">
                            {nav.find((n) => n.href === path)?.label ??
                                "Overview"}
                        </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <Button
                            onClick={() => setBookingOpen(true)}
                            className="h-9 px-3 sm:px-3.5"
                        >
                            <Plus data-icon="inline-start" />
                            <span>New booking</span>
                        </Button>
                    </div>
                </header>
                <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-9 lg:py-9">
                    {children}
                </main>
            </div>
            <BookingDialog />
        </div>
    );
}
