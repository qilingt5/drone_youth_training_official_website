"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";
import type { Translate } from "@/i18n/translate";
import { ACCEPTED_TYPES, UPLOAD_LIMIT_MB } from "@/lib/media-config";
import { checkFile, uploadErrorText, uploadFile, type MediaView } from "./shared";

type Job = { key: string; name: string; progress: number; state: "queued" | "uploading" | "done" | "error"; error?: string };

type Props = {
  t: Translate;
  onUploaded: (item: MediaView) => void;
  /** Content that also accepts dropped files (e.g. the media grid). */
  children?: ReactNode;
  compact?: boolean;
};

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes("Files");

/**
 * WordPress-style uploader: drop files anywhere on this area (or pick them
 * with the button). Files upload one at a time with a progress bar each.
 */
export function Dropzone({ t, onUploaded, children, compact }: Props) {
  const [active, setActive] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const depth = useRef(0);
  const input = useRef<HTMLInputElement>(null);

  const update = (key: string, patch: Partial<Job>) => setJobs((all) => all.map((j) => (j.key === key ? { ...j, ...patch } : j)));

  async function handleFiles(list: FileList | File[]) {
    const files = Array.from(list);
    const batch: Job[] = files.map((f, i) => ({ key: `${Date.now()}-${i}-${f.name}`, name: f.name, progress: 0, state: "queued" }));
    setJobs((all) => [...batch, ...all].slice(0, 30));
    for (const [i, file] of files.entries()) {
      const job = batch[i];
      const problem = checkFile(file);
      if (problem) {
        update(job.key, { state: "error", error: uploadErrorText(t, problem) });
        continue;
      }
      update(job.key, { state: "uploading" });
      const result = await uploadFile(file, (progress) => update(job.key, { progress }));
      if (result.item) {
        update(job.key, { state: "done", progress: 100 });
        onUploaded(result.item);
      } else {
        update(job.key, { state: "error", error: uploadErrorText(t, result.error ?? "server") });
      }
    }
  }

  const events = {
    onDragEnter: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth.current++;
      setActive(true);
    },
    onDragOver: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setActive(false);
    },
    onDrop: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth.current = 0;
      setActive(false);
      if (e.dataTransfer.files.length) void handleFiles(e.dataTransfer.files);
    },
  };

  return (
    <div className={`drop-area ${active ? "is-active" : ""}`} {...events}>
      <div className={`dropzone ${compact ? "dropzone-compact" : ""}`}>
        <p className="dropzone-title">{active ? t("admin.media.dropActive") : t("admin.media.drop")}</p>
        <p className="muted">{t("admin.media.or")}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => input.current?.click()}>
          {t("admin.media.choose")}
        </button>
        <p className="muted">{t("admin.media.limits", UPLOAD_LIMIT_MB)}</p>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPTED_TYPES.join(",")}
          hidden
          data-testid="media-file-input"
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {jobs.length > 0 ? (
        <ul className="upload-jobs" aria-live="polite">
          {jobs.map((j) => (
            <li key={j.key} className={`upload-job is-${j.state}`}>
              <span>
                {j.state === "error"
                  ? t("admin.media.uploadError", j.name, j.error ?? "")
                  : j.state === "done"
                    ? t("admin.media.uploaded", j.name)
                    : t("admin.media.uploading", j.name, j.progress)}
              </span>
              {j.state === "uploading" || j.state === "queued" ? <progress max={100} value={j.progress} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {children}
      {active ? (
        <div className="drop-overlay" aria-hidden="true">
          <span>{t("admin.media.dropActive")}</span>
        </div>
      ) : null}
    </div>
  );
}
