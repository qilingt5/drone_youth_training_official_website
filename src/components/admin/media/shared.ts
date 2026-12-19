import type { Translate } from "@/i18n/translate";
import type { MediaView, Usage } from "@/lib/media-store";
import { ACCEPTED_TYPES, UPLOAD_LIMIT_MB } from "@/lib/media-config";

export type { MediaView, Usage };

export function usageLabel(t: Translate, u: Usage): string {
  switch (u.kind) {
    case "hero":
      return t("admin.media.usage.hero");
    case "poster":
      return t("admin.media.usage.poster");
    case "gallery":
      return t("admin.media.usage.gallery", u.position);
    case "course":
      return t("admin.media.usage.course", u.courseTitle);
  }
}

export function uploadErrorText(t: Translate, code: string): string {
  if (code === "type") return t("admin.media.err.type");
  if (code === "size") return t("admin.media.err.size", UPLOAD_LIMIT_MB);
  if (code === "invalid") return t("admin.media.err.invalid");
  return t("admin.media.err.server");
}

/** Checks a file before uploading it; the server checks again by content. */
export function checkFile(file: File): string | null {
  // Some systems report no type; the server then decides from the content.
  if (file.type && !(ACCEPTED_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size > UPLOAD_LIMIT_MB * 1024 * 1024) return "size";
  return null;
}

/** Uploads one file with progress reporting (fetch cannot report upload progress). */
export function uploadFile(file: File, onProgress: (percent: number) => void): Promise<{ item?: MediaView; error?: string }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as { item?: Omit<MediaView, "usage">; error?: string };
        if (xhr.status === 200 && json.item) resolve({ item: { ...json.item, usage: [] } });
        else resolve({ error: json.error ?? "server" });
      } catch {
        resolve({ error: "server" });
      }
    };
    xhr.onerror = () => resolve({ error: "server" });
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}
