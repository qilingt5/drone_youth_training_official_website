import { en, type MessageKey } from "./en";
import { format, placeholdersMatch, type FormatArg } from "./format";

/** A flat map of translation key -> translated template. */
export type Dictionary = Record<string, string>;

export type Translate = {
  (key: MessageKey, ...args: FormatArg[]): string;
  /**
   * Admin-managed content (e.g. program titles). `english` is the value stored
   * in the admin; the translation is looked up under `key`. Content is
   * rendered through the same formatter via "%s" so that literal % signs typed
   * by staff are displayed verbatim.
   */
  content: (key: string, english: string) => string;
};

const english: Dictionary = en;

/**
 * Builds a translator from a locale's dictionary. Works on the server and on
 * the client (client components receive a pre-merged dictionary as a prop).
 * Fallback order: translation (if its placeholders match English) -> English.
 */
export function createTranslator(translations: Dictionary = {}): Translate {
  const resolve = (key: string, fallback: string | undefined): string | undefined => {
    const candidate = translations[key];
    if (candidate && candidate.trim() !== "" && (fallback === undefined || placeholdersMatch(fallback, candidate))) {
      return candidate;
    }
    return fallback;
  };

  const t = ((key: MessageKey, ...args: FormatArg[]) => {
    const template = resolve(key, english[key]);
    if (template === undefined) {
      // Unknown key: surface it visibly in development rather than failing.
      return key;
    }
    return format(template, ...args);
  }) as Translate;

  t.content = (key: string, englishText: string) => format("%s", resolve(key, englishText) ?? englishText);

  return t;
}

/**
 * Returns English merged with a locale's translations for the given key
 * prefixes, ready to hand to a client component.
 */
export function pickMessages(translations: Dictionary, prefixes: string[]): Dictionary {
  const out: Dictionary = {};
  for (const key of Object.keys(english)) {
    if (prefixes.some((p) => key.startsWith(p))) {
      const tr = translations[key];
      out[key] = tr && placeholdersMatch(english[key], tr) ? tr : english[key];
    }
  }
  return out;
}

/** Translation keys used for admin-managed program content. */
export const courseKeys = {
  title: (id: string) => `content.course.${id}.title`,
  summary: (id: string) => `content.course.${id}.summary`,
};
