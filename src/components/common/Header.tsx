import LangSwitcher from "@/components/common/LangSwitcher";
import type { Locale } from "@/i18n/config";

export default function Header({ locale }: { locale: Locale | string }) {
  const emoji = locale === "fr" ? "🥖" : locale === "en" ? "🫖" : null;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <h1 className="text-lg font-bold">🚐 TripScript</h1>
        {emoji && (
          <span
            className="mx-4 text-xl"
            aria-label={locale === "fr" ? "baguette" : "tea"}
            role="img"
          >
            {emoji}
          </span>
        )}
        <LangSwitcher currentLocale={locale} />
      </div>
    </header>
  );
}
