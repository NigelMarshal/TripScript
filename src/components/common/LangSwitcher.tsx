import Link from "next/link";
import { locales, type Locale } from "@/i18n/config";

export default function LangSwitcher({
  currentLocale,
}: {
  currentLocale: Locale | string;
}) {
  return (
    <nav className="flex items-center gap-2 text-slate-200">
      {locales.map((loc) => (
        <Link
          key={loc}
          href={`/${loc}/plan`}
          aria-current={currentLocale === loc ? "page" : undefined}
          className="rounded-full border border-slate-700 px-3 py-1.5 hover:bg-slate-800"
        >
          {loc.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
