import { en } from "./en";
import { courseKeys, type Dictionary } from "./translate";
import type { Course } from "@/lib/store";

/** The parts of a media item that need translating. */
export type TranslatableMedia = { id: string; alt: string };

export const mediaAltKey = (id: string) => `content.media.${id}.alt`;

/**
 * Builds the contents of en.json: every English UI string plus the English
 * text of admin-managed content (program titles and summaries, image alt
 * text), as a flat { key: "English" } map. The same function backs
 * `npm run i18n:export` and the admin download, so both produce identical files.
 *
 * Translators return the file with the same keys and translated values; the
 * admin panel's importer matches each English field to its translation by key.
 */
export function buildEnglishExport(courses: Course[], media: TranslatableMedia[] = []): Dictionary {
  const out: Dictionary = { ...en };
  for (const course of courses) {
    out[courseKeys.title(course.id)] = course.title;
    out[courseKeys.summary(course.id)] = course.summary;
  }
  for (const item of media) {
    if (item.alt.trim()) out[mediaAltKey(item.id)] = item.alt;
  }
  return out;
}

export function serializeExport(dict: Dictionary): string {
  return `${JSON.stringify(dict, null, 2)}\n`;
}
