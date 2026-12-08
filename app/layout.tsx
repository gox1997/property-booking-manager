import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
export const metadata: Metadata = {
    title: "ProManage | Property & Guest Booking Management",
    description: "Manage properties, guests, and bookings in one thoughtful workspace. Explore the read-only ProManage demo.",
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
                {children}
            </body>
        </html>
    );
}
