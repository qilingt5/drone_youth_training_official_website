import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Dictionary } from "@/i18n/translate";
import type { Locale } from "@/i18n/config";

/**
 * Tiny JSON-file persistence layer. It keeps the project dependency-free and
 * easy to run locally. For production on a read-only or multi-instance host
 * (e.g. serverless), swap these functions for a database; the rest of the app
 * only talks to this module.
 */

const ROOT = process.cwd();
const STORE_DIR = path.join(ROOT, "data", "store");
const SEED_DIR = path.join(ROOT, "data", "seed");
export const TRANSLATIONS_DIR = path.join(ROOT, "data", "translations");

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type Course = {
  id: string;
  title: string;
  summary: string;
  level: CourseLevel;
  ageMin: number;
  ageMax: number;
  sessions: number;
  durationMin: number;
  price: string;
  image: string;
  published: boolean;
};

export type Inquiry = {
  id: string;
  createdAt: string;
  guardianName: string;
  email: string;
  phone: string;
  studentAge: number;
  program: string;
  message: string;
  locale: string;
  status: "new" | "contacted";
};

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await fs.rename(tmp, file);
}

// ── Courses ──────────────────────────────────────────────────────────────

const coursesFile = path.join(STORE_DIR, "courses.json");

export async function listCourses(): Promise<Course[]> {
  const stored = await readJson<Course[] | null>(coursesFile, null);
  if (stored) return stored;
  return readJson<Course[]>(path.join(SEED_DIR, "courses.json"), []);
}

export async function getCourse(id: string): Promise<Course | undefined> {
  return (await listCourses()).find((c) => c.id === id);
}

export async function saveCourse(input: Omit<Course, "id"> & { id?: string }): Promise<Course> {
  const courses = await listCourses();
  const id = input.id || slugify(input.title) || randomUUID().slice(0, 8);
  const course: Course = { ...input, id };
  const index = courses.findIndex((c) => c.id === input.id);
  if (index >= 0) {
    courses[index] = course;
  } else {
    let unique = id;
    for (let n = 2; courses.some((c) => c.id === unique); n++) unique = `${id}-${n}`;
    course.id = unique;
    courses.push(course);
  }
  await writeJson(coursesFile, courses);
  return course;
}

export async function deleteCourse(id: string): Promise<void> {
  const courses = (await listCourses()).filter((c) => c.id !== id);
  await writeJson(coursesFile, courses);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

// ── Inquiries ────────────────────────────────────────────────────────────

const inquiriesFile = path.join(STORE_DIR, "inquiries.json");

export async function listInquiries(): Promise<Inquiry[]> {
  const items = await readJson<Inquiry[]>(inquiriesFile, []);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addInquiry(input: Omit<Inquiry, "id" | "createdAt" | "status">): Promise<Inquiry> {
  const items = await readJson<Inquiry[]>(inquiriesFile, []);
  const inquiry: Inquiry = { ...input, id: randomUUID(), createdAt: new Date().toISOString(), status: "new" };
  items.push(inquiry);
  await writeJson(inquiriesFile, items);
  return inquiry;
}

export async function updateInquiry(id: string, patch: Partial<Pick<Inquiry, "status">>): Promise<void> {
  const items = await readJson<Inquiry[]>(inquiriesFile, []);
  await writeJson(
    inquiriesFile,
    items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
  );
}

export async function deleteInquiry(id: string): Promise<void> {
  const items = await readJson<Inquiry[]>(inquiriesFile, []);
  await writeJson(
    inquiriesFile,
    items.filter((i) => i.id !== id),
  );
}

// ── Translations ─────────────────────────────────────────────────────────

function translationFile(locale: Locale): string {
  return path.join(TRANSLATIONS_DIR, `${locale}.json`);
}

export async function readTranslations(locale: Locale): Promise<Dictionary> {
  if (locale === "en") return {};
  return readJson<Dictionary>(translationFile(locale), {});
}

export async function writeTranslations(locale: Locale, dict: Dictionary): Promise<void> {
  const sorted = Object.fromEntries(
    Object.entries(dict)
      .filter(([, v]) => typeof v === "string" && v.trim() !== "")
      .sort(([a], [b]) => a.localeCompare(b)),
  );
  await writeJson(translationFile(locale), sorted);
}
