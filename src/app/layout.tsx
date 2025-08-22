import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TripScript",
  description: "Plan road trips with a clean, modern stack",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
