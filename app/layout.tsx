import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
export const metadata: Metadata = {
    title: "ProManage | ProManage – Property & Guest Booking Management",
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
                {children}
            </body>
        </html>
    );
}
