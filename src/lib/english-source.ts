import { buildEnglishExport } from "@/i18n/export";
import { listMedia } from "@/lib/media-store";
import { listCourses } from "@/lib/store";

/** en.json contents from the current UI strings, programs and media library. */
export async function loadEnglishSource() {
  const [courses, media] = await Promise.all([listCourses(), listMedia()]);
  return buildEnglishExport(courses, media);
}
