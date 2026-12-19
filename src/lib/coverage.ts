import { placeholdersMatch } from "@/i18n/format";
import type { Dictionary } from "@/i18n/translate";

export function coverage(english: Dictionary, translations: Dictionary) {
  const keys = Object.keys(english);
  const translated = keys.filter((k) => translations[k] && placeholdersMatch(english[k], translations[k])).length;
  return { translated, total: keys.length, percent: keys.length ? Math.round((translated / keys.length) * 100) : 0 };
}
