import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { ManagerProvider } from "@/components/manager/store";
import { AppShell } from "@/components/manager/app-shell";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
export const metadata: Metadata = {
    title: "ProManage | Property management",
    description: "A thoughtful home for your short-term rental business.",
};
export const viewport: Viewport = {
    colorScheme: "light",
    themeColor: "#f7f8f7",
};
export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="bg-background">
            <body className={`${geist.variable} font-sans antialiased`}>
                <ManagerProvider>
                    <AppShell>{children}</AppShell>
                </ManagerProvider>
            </body>
        </html>
    );
}
