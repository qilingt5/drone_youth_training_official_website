/**
 * Locales the site can display. English is the source language; every other
 * locale is filled in by importing a translated copy of i18n/en.json through
 * the admin panel (Admin → Translations). Untranslated strings fall back to
 * English automatically.
 *
 * Language names are endonyms (each language's own name for itself) and are
 * deliberately not routed through the translator.
 */
export const locales = [
  { code: "en", name: "English", dir: "ltr" },
  { code: "es", name: "Español", dir: "ltr" },
  { code: "fr", name: "Français", dir: "ltr" },
  { code: "zh", name: "中文", dir: "ltr" },
  { code: "ar", name: "العربية", dir: "rtl" },
] as const;

export type Locale = (typeof locales)[number]["code"];

export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return locales.some((l) => l.code === value);
}

export function localeDir(locale: Locale): "ltr" | "rtl" {
  return locales.find((l) => l.code === locale)?.dir ?? "ltr";
}

export const translatableLocales = locales.filter((l) => l.code !== defaultLocale);
