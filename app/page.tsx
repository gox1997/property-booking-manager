import { AppShell } from "@/components/manager/app-shell";
import { Dashboard } from "@/components/manager/dashboard";
import { ManagerProvider } from "@/components/manager/store";
import { loadManagerData } from "@/lib/data/load-manager-data";

export default async function Page() {
    const data = await loadManagerData();
    return (
        <ManagerProvider data={data}>
            <AppShell>
                <Dashboard />
            </AppShell>
        </ManagerProvider>
    );
}
