import { defineRouting } from "next-intl/routing";
import { locales, defaultLocale } from "./config";

// Define routing configuration for next-intl
export const routing = defineRouting({
  locales,
  defaultLocale,
});
