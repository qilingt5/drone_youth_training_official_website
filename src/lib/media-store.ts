import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import sharp, { type Metadata } from "sharp";
import { builtinPhotos, builtinUrl, defaultSiteImages, type Credit } from "@/content/media";
import { DATA_DIR, STORE_DIR, listCourses, readJson, writeJson, type Course } from "@/lib/store";

/**
 * Media library and site image settings, in the spirit of WordPress:
 *  - every image (bundled or uploaded) is a MediaItem in the library;
 *  - Site images decides which item is the hero background, the video cover
 *    and the gallery; programs reference an item by id.
 * Uploaded files are stored in DATA_DIR/uploads and served by /media/<file>.
 */

export type MediaItem = {
  id: string;
  /** Uploaded file name in DATA_DIR/uploads (absent for bundled photos). */
  file?: string;
  originalName: string;
  mime: string;
  width: number;
  height: number;
  /** Bytes; 0 for bundled photos. */
  size: number;
  title: string;
  /** English alt text; translations use the key content.media.<id>.alt. */
  alt: string;
  credit?: Credit;
  builtin: boolean;
  createdAt: string;
};

export type SiteImages = {
  hero: string;
  /** Focal point of the hero background, in % of width and height. */
  heroFocus: { x: number; y: number };
  /** Darkness of the overlay behind the hero text, 0–90 (%). */
  heroOverlay: number;
  videoPoster: string;
  gallery: string[];
};

export type Usage =
  | { kind: "hero" }
  | { kind: "poster" }
  | { kind: "gallery"; position: number }
  | { kind: "course"; courseId: string; courseTitle: string };

import { MAX_DIMENSION, UPLOAD_LIMIT_MB } from "@/lib/media-config";
export { ACCEPTED_TYPES, MAX_DIMENSION, UPLOAD_LIMIT_MB } from "@/lib/media-config";

const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const mediaFile = path.join(STORE_DIR, "media.json");
const siteFile = path.join(STORE_DIR, "site-images.json");

export { mediaAltKey } from "@/i18n/export";

function builtinItems(): MediaItem[] {
  return builtinPhotos.map((p) => ({
    id: p.id,
    originalName: p.commonsFile,
    mime: "image/jpeg",
    width: p.width,
    height: p.height,
    size: 0,
    title: p.title,
    alt: p.alt,
    credit: p.credit,
    builtin: true,
    createdAt: "2026-12-19T00:00:00.000Z",
  }));
}

/** All library items, newest uploads first, bundled photos last. */
export async function listMedia(): Promise<MediaItem[]> {
  const stored = await readJson<MediaItem[] | null>(mediaFile, null);
  const items = stored ?? builtinItems();
  return [...items].sort((a, b) => Number(a.builtin) - Number(b.builtin) || b.createdAt.localeCompare(a.createdAt));
}

async function saveMedia(items: MediaItem[]): Promise<void> {
  await writeJson(mediaFile, items);
}

export async function getMedia(id: string): Promise<MediaItem | undefined> {
  return (await listMedia()).find((m) => m.id === id);
}

/** Public URL of an item. */
export function mediaUrl(item: MediaItem): string {
  if (item.file) return `/media/${item.file}`;
  const builtin = builtinPhotos.find((p) => p.id === item.id);
  return builtin ? builtinUrl(builtin) : "";
}

export async function updateMedia(
  id: string,
  patch: Partial<Pick<MediaItem, "title" | "alt" | "credit">>,
): Promise<MediaItem | undefined> {
  const items = await listMedia();
  const item = items.find((m) => m.id === id);
  if (!item) return undefined;
  if (patch.title !== undefined) item.title = patch.title.trim().slice(0, 200);
  if (patch.alt !== undefined) item.alt = patch.alt.trim().slice(0, 300);
  if (patch.credit !== undefined) {
    const c = patch.credit;
    item.credit = c.author.trim() || c.license.trim() ? c : undefined;
  }
  await saveMedia(items);
  return item;
}

/** Deletes an item that is not in use. Returns the places it is used otherwise. */
export async function deleteMedia(id: string): Promise<{ ok: boolean; usage: Usage[] }> {
  const usage = mediaUsage(id, await getSiteImages(), await listCourses());
  if (usage.length > 0) return { ok: false, usage };
  const items = await listMedia();
  const item = items.find((m) => m.id === id);
  if (!item) return { ok: true, usage: [] };
  if (item.file) await fs.rm(path.join(UPLOAD_DIR, item.file), { force: true });
  await saveMedia(items.filter((m) => m.id !== id));
  return { ok: true, usage: [] };
}

// ── Uploads ──────────────────────────────────────────────────────────────

export class UploadError extends Error {
  constructor(public code: "type" | "size" | "invalid") {
    super(code);
  }
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

function slug(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image"
  );
}

/**
 * Validates and stores an uploaded image. The file type is detected from its
 * content (not its name). Photos are auto-rotated, scaled down to
 * MAX_DIMENSION and re-encoded, which also strips EXIF data such as GPS
 * location: important for photos of students.
 */
export async function addUpload(originalName: string, bytes: Buffer): Promise<MediaItem> {
  if (bytes.length > UPLOAD_LIMIT_MB * 1024 * 1024) throw new UploadError("size");

  let meta: Metadata;
  try {
    meta = await sharp(bytes).metadata();
  } catch {
    throw new UploadError("invalid");
  }
  const mime = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" }[meta.format as string];
  if (!mime) throw new UploadError("type");

  let output: Buffer;
  let width = meta.width ?? 0;
  let height = meta.height ?? 0;
  if (mime === "image/gif") {
    output = bytes; // keep animation as-is
  } else {
    const pipeline = sharp(bytes).rotate().resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true });
    const encoded =
      mime === "image/png"
        ? pipeline.png({ compressionLevel: 9 })
        : mime === "image/webp"
          ? pipeline.webp({ quality: 82 })
          : pipeline.jpeg({ quality: 82, mozjpeg: true });
    const { data, info } = await encoded.toBuffer({ resolveWithObject: true });
    output = data;
    width = info.width;
    height = info.height;
  }

  const id = `${slug(originalName)}-${randomBytes(3).toString("hex")}`;
  const file = `${id}.${EXT[mime]}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, file), output);

  const item: MediaItem = {
    id,
    file,
    originalName: originalName.slice(0, 200),
    mime,
    width,
    height,
    size: output.length,
    title: originalName.replace(/\.[^.]+$/, "").slice(0, 200),
    alt: "",
    builtin: false,
    createdAt: new Date().toISOString(),
  };
  const items = await listMedia();
  items.push(item);
  await saveMedia(items);
  return item;
}

/** Reads an uploaded file for /media/<file>. Only plain generated names are accepted. */
export async function readUpload(file: string): Promise<{ bytes: Buffer; mime: string } | null> {
  const match = /^[a-z0-9-]+\.(jpg|png|webp|gif)$/.exec(file);
  if (!match) return null;
  try {
    const bytes = await fs.readFile(path.join(UPLOAD_DIR, file));
    const mime = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" }[match[1]]!;
    return { bytes, mime };
  } catch {
    return null;
  }
}

// ── Site images ──────────────────────────────────────────────────────────

export async function getSiteImages(): Promise<SiteImages> {
  const stored = await readJson<Partial<SiteImages>>(siteFile, {});
  return { ...defaultSiteImages, ...stored, heroFocus: { ...defaultSiteImages.heroFocus, ...stored.heroFocus } };
}

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
};

/** Validates ids against the library before saving. */
export async function saveSiteImages(input: SiteImages): Promise<SiteImages> {
  const ids = new Set((await listMedia()).map((m) => m.id));
  const current = await getSiteImages();
  const next: SiteImages = {
    hero: ids.has(input.hero) ? input.hero : current.hero,
    heroFocus: { x: clamp(input.heroFocus?.x, 0, 100, 50), y: clamp(input.heroFocus?.y, 0, 100, 50) },
    heroOverlay: clamp(input.heroOverlay, 0, 90, 88),
    videoPoster: ids.has(input.videoPoster) ? input.videoPoster : current.videoPoster,
    gallery: [...new Set((input.gallery ?? []).filter((id) => ids.has(id)))].slice(0, 24),
  };
  await writeJson(siteFile, next);
  return next;
}

export function mediaUsage(id: string, site: SiteImages, courses: Course[]): Usage[] {
  const usage: Usage[] = [];
  if (site.hero === id) usage.push({ kind: "hero" });
  if (site.videoPoster === id) usage.push({ kind: "poster" });
  site.gallery.forEach((g, i) => g === id && usage.push({ kind: "gallery", position: i + 1 }));
  for (const c of courses) if (c.image === id) usage.push({ kind: "course", courseId: c.id, courseTitle: c.title });
  return usage;
}

// ── Views for the admin UI ───────────────────────────────────────────────

export type MediaView = MediaItem & { url: string; usage: Usage[] };

export async function listMediaViews(): Promise<MediaView[]> {
  const [items, site, courses] = await Promise.all([listMedia(), getSiteImages(), listCourses()]);
  return items.map((m) => ({ ...m, url: mediaUrl(m), usage: mediaUsage(m.id, site, courses) }));
}
