import LangSwitcher from "@/components/common/LangSwitcher";
import type { Locale } from "@/i18n/config";

export default function Header({ locale }: { locale: Locale | string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <strong className="text-lg">🚐 TripScript</strong>
        <LangSwitcher currentLocale={locale} />
      </div>
    </header>
  );
}
