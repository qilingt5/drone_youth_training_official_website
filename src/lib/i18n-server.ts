import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { createTranslator } from "@/i18n/translate";
import { readTranslations } from "@/lib/store";

/** Validates a route's locale param and returns a translator for it. */
export async function loadLocale(param: string) {
  if (!isLocale(param)) notFound();
  const locale: Locale = param;
  const translations = await readTranslations(locale);
  return { locale, translations, t: createTranslator(translations) };
}
