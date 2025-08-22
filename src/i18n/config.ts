// Available locales that can be used (kept as literal types with `as const`)
export const locales = ["en", "pt", "fr"] as const;

// Union type of all supported locales
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
