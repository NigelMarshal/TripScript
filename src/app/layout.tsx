import "./globals.css";
import type { Metadata } from "next";
import { StopsProvider } from "@/contexts/StopsContext";
import MocksClient from "@/mocks/MocksClient";
import MockBadge from "@/app/MockBadge";

export const metadata: Metadata = {
  title: "TripScript",
  description: "Get the script of your next trip!",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const useMocks = process.env.NEXT_PUBLIC_MOCKS === "true";
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        {/* Visual identifiers for mock mode */}
        {useMocks && <MocksClient />}
        {useMocks && <MockBadge />}
        <StopsProvider>{children}</StopsProvider>
      </body>
    </html>
  );
}
