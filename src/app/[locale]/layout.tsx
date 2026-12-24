import type { Metadata } from "next";
import Header from "@/components/common/Header";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale, getMessages } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { notFound } from "next/navigation";
import MocksClient from "@/mocks/MocksClient";
import MockBadge from "@/app/MockBadge";

export const metadata: Metadata = {
  title: "TripScript",
  description: "Get the script of your trip today!",
};

// Pre gen static pages for all supported locales at build time
// Optimizes performance and SEO
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  // Guard against unsupported locales
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Make the current locale available to all next-intl APIs in this request
  setRequestLocale(locale);

  // Load messages via request.ts
  const messages = await getMessages();

  const useMocks = process.env.NEXT_PUBLIC_MOCKS === "true";

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-slate-950 text-slate-100">
        {/* Visual identifiers for mock mode */}
        {useMocks && <MocksClient />}
        {useMocks && <MockBadge />}
        {/* Provide the locale and messages to the application */}
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Header locale={locale} />
          <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
