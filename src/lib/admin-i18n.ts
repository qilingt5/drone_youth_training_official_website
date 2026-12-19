import { cookies } from "next/headers";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { createTranslator } from "@/i18n/translate";
import { readTranslations } from "@/lib/store";

export const ADMIN_LOCALE_COOKIE = "admin_locale";

/** The admin UI is translated too; staff pick their language in the sidebar. */
export async function getAdminI18n() {
  const value = (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value ?? defaultLocale;
  const locale: Locale = isLocale(value) ? value : defaultLocale;
  const translations = await readTranslations(locale);
  return { locale, translations, t: createTranslator(translations) };
}
