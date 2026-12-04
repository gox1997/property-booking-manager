import { notFound } from "next/navigation";
import { AppShell } from "@/components/manager/app-shell";
import { Dashboard } from "@/components/manager/dashboard";
import { BookingsView } from "@/components/manager/bookings";
import { PropertiesView, GuestsView } from "@/components/manager/directory";
import { ManagerProvider } from "@/components/manager/store";
import { loadManagerData } from "@/lib/data/load-manager-data";

const sections = {
    dashboard: Dashboard,
    bookings: BookingsView,
    properties: PropertiesView,
    guests: GuestsView,
} as const;
type Section = keyof typeof sections;
const isSection = (value: string): value is Section => value in sections;

export default async function Page({
    params,
}: {
    params: Promise<{ section: string }>;
}) {
    const { section } = await params;
    if (!isSection(section)) notFound();
    const View = sections[section];
    const data = await loadManagerData();
    return (
        <ManagerProvider data={data}>
            <AppShell>
                <View />
            </AppShell>
        </ManagerProvider>
    );
}
