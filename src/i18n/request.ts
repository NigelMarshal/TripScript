import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

// Get locale and messages for the current locale
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  // Determine the locale to use (fallback to defaultLocale if not supported)
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  // Load messages from /src/messages/{locale}.json
  const messages = (await import(`../messages/${locale}.json`)).default;

  return { locale, messages };
});
