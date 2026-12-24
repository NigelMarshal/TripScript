import "./globals.css";
import type { Metadata } from "next";
import { StopsProvider } from "@/contexts/StopsContext";
import MocksClient from "@/mocks/MocksClient";

export const metadata: Metadata = {
  title: "TripScript",
  description: "Get the script of your next trip!",
  icons: {
    icon: "/favicon.ico",
  },
};

// <html> and <body> are in [locale]/layout.tsx, which knows the language of the page.
// The stops live up here, so they stay when the language changes
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const useMocks = process.env.NEXT_PUBLIC_MOCKS === "true";
  return (
    <StopsProvider>
      {/* Renders nothing. Up here it starts the mock worker once, not at each language change */}
      {useMocks && <MocksClient />}
      {children}
    </StopsProvider>
  );
}
