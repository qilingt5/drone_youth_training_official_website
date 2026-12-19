"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { ADMIN_LOCALE_COOKIE } from "@/lib/admin-i18n";
import { isLocale, type Locale } from "@/i18n/config";
import { loadEnglishSource } from "@/lib/english-source";
import {
  deleteMedia,
  getSiteImages,
  listMediaViews,
  saveSiteImages,
  updateMedia,
  type MediaView,
  type SiteImages,
  type Usage,
} from "@/lib/media-store";
import { placeholdersMatch } from "@/i18n/format";
import {
  deleteCourse,
  deleteInquiry,
  listCourses,
  readTranslations,
  saveCourse,
  updateInquiry,
  writeTranslations,
  type CourseLevel,
} from "@/lib/store";

// ── Session ──────────────────────────────────────────────────────────────

export async function loginAction(_prev: { error: boolean }, formData: FormData): Promise<{ error: boolean }> {
  if (!checkPassword(String(formData.get("password") ?? ""))) return { error: true };
  await createSession();
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function setAdminLocaleAction(formData: FormData) {
  const locale = String(formData.get("locale") ?? "");
  if (isLocale(locale)) {
    (await cookies()).set(ADMIN_LOCALE_COOKIE, locale, { path: "/admin", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  }
  revalidatePath("/admin", "layout");
}

// ── Courses ──────────────────────────────────────────────────────────────

const LEVELS: CourseLevel[] = ["beginner", "intermediate", "advanced"];

export async function saveCourseAction(formData: FormData) {
  await requireAdmin();
  const num = (name: string, fallback: number) => {
    const n = Number(formData.get(name));
    return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
  };
  const level = String(formData.get("level")) as CourseLevel;
  const ageMin = num("ageMin", 8);
  await saveCourse({
    id: String(formData.get("id") ?? "") || undefined,
    title: String(formData.get("title") ?? "").trim() || "Untitled program",
    summary: String(formData.get("summary") ?? "").trim(),
    level: LEVELS.includes(level) ? level : "beginner",
    ageMin,
    ageMax: Math.max(ageMin, num("ageMax", 18)),
    sessions: num("sessions", 8),
    durationMin: num("durationMin", 60),
    price: String(formData.get("price") ?? "").trim(),
    image: String(formData.get("image") ?? "").trim() || "phantom",
    published: formData.get("published") === "on",
  });
  revalidatePath("/", "layout");
  redirect("/admin/courses");
}

export async function deleteCourseAction(formData: FormData) {
  await requireAdmin();
  await deleteCourse(String(formData.get("id")));
  revalidatePath("/", "layout");
}

// ── Inquiries ────────────────────────────────────────────────────────────

export async function setInquiryStatusAction(formData: FormData) {
  await requireAdmin();
  const status = formData.get("status") === "contacted" ? "contacted" : "new";
  await updateInquiry(String(formData.get("id")), { status });
  revalidatePath("/admin", "layout");
}

export async function deleteInquiryAction(formData: FormData) {
  await requireAdmin();
  await deleteInquiry(String(formData.get("id")));
  revalidatePath("/admin", "layout");
}

// ── Translations ─────────────────────────────────────────────────────────

export type Rejection = { key: string; english: string; translation: string };

export type ImportReport = {
  ok: boolean;
  badFile?: boolean;
  imported: number;
  unknown: string[];
  rejected: Rejection[];
};

/** Accepts a flat { key: text } object; nested objects are flattened with dots. */
function flatten(input: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  for (const [k, v] of Object.entries(input)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out[key] = v;
    else if (typeof v === "object" && v !== null && !Array.isArray(v)) flatten(v, key, out);
  }
  return out;
}

async function englishSource() {
  return loadEnglishSource();
}

/**
 * Import a translated copy of en.json for `locale`. Each English field is
 * matched to its translation by key. Strings whose placeholders (%s, %d, %1$s)
 * differ from English are rejected so a translation can never break a page.
 */
export async function importTranslationsAction(locale: string, data: unknown): Promise<ImportReport> {
  await requireAdmin();
  if (!isLocale(locale) || locale === "en") return { ok: false, badFile: true, imported: 0, unknown: [], rejected: [] };
  const flat = flatten(data);
  if (!flat || Object.keys(flat).length === 0) return { ok: false, badFile: true, imported: 0, unknown: [], rejected: [] };

  const english = await englishSource();
  const current = await readTranslations(locale);
  const unknown: string[] = [];
  const rejected: Rejection[] = [];
  let imported = 0;

  for (const [key, text] of Object.entries(flat)) {
    const source = english[key];
    if (source === undefined) {
      unknown.push(key);
      continue;
    }
    if (text.trim() === "") continue;
    if (!placeholdersMatch(source, text)) {
      rejected.push({ key, english: source, translation: text });
      continue;
    }
    current[key] = text;
    imported++;
  }

  await writeTranslations(locale as Locale, current);
  revalidatePath("/", "layout");
  return { ok: true, imported, unknown, rejected };
}

/** Save inline edits. An empty string removes the translation (falls back to English). */
export async function saveTranslationsAction(
  locale: string,
  changes: Record<string, string>,
): Promise<{ ok: boolean; saved: number; rejected: Rejection[] }> {
  await requireAdmin();
  if (!isLocale(locale) || locale === "en") return { ok: false, saved: 0, rejected: [] };
  const english = await englishSource();
  const current = await readTranslations(locale);
  const rejected: Rejection[] = [];
  let saved = 0;
  for (const [key, raw] of Object.entries(changes)) {
    const source = english[key];
    if (source === undefined) continue;
    const text = raw.trim() === "" ? "" : raw;
    if (text === "") {
      delete current[key];
      saved++;
    } else if (placeholdersMatch(source, text)) {
      current[key] = text;
      saved++;
    } else {
      rejected.push({ key, english: source, translation: text });
    }
  }
  await writeTranslations(locale as Locale, current);
  revalidatePath("/", "layout");
  return { ok: true, saved, rejected };
}

// ── Media library & site images ─────────────────────────────────────────


function refreshSite() {
  revalidatePath("/", "layout");
}

export async function updateMediaAction(
  id: string,
  fields: { title: string; alt: string; author: string; license: string; licenseUrl: string; sourceUrl: string },
): Promise<MediaView[]> {
  await requireAdmin();
  const url = (v: string) => (/^https?:\/\//.test(v.trim()) ? v.trim() : "");
  await updateMedia(id, {
    title: String(fields.title ?? ""),
    alt: String(fields.alt ?? ""),
    credit: {
      author: String(fields.author ?? "").trim().slice(0, 120),
      license: String(fields.license ?? "").trim().slice(0, 60),
      licenseUrl: url(String(fields.licenseUrl ?? "")),
      sourceUrl: url(String(fields.sourceUrl ?? "")),
    },
  });
  refreshSite();
  return listMediaViews();
}

export async function deleteMediaAction(id: string): Promise<{ ok: boolean; usage: Usage[]; items: MediaView[] }> {
  await requireAdmin();
  const result = await deleteMedia(id);
  if (result.ok) refreshSite();
  return { ...result, items: await listMediaViews() };
}

/** Quick placement from the media library ("Set as hero background", ...). */
export async function placeMediaAction(id: string, slot: "hero" | "poster" | "gallery"): Promise<MediaView[]> {
  await requireAdmin();
  const site = await getSiteImages();
  if (slot === "hero") site.hero = id;
  if (slot === "poster") site.videoPoster = id;
  if (slot === "gallery" && !site.gallery.includes(id)) site.gallery.push(id);
  await saveSiteImages(site);
  refreshSite();
  return listMediaViews();
}

export async function saveSiteImagesAction(site: SiteImages): Promise<SiteImages> {
  await requireAdmin();
  const saved = await saveSiteImages(site);
  refreshSite();
  return saved;
}

export async function listMediaAction(): Promise<MediaView[]> {
  await requireAdmin();
  return listMediaViews();
}
