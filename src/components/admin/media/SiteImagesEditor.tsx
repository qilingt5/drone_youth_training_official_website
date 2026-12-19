"use client";

import { useEffect, useState, useTransition, type DragEvent, type KeyboardEvent, type MouseEvent } from "react";
import { saveSiteImagesAction } from "@/app/(admin)/admin/actions";
import { createTranslator, type Dictionary } from "@/i18n/translate";
import type { SiteImages } from "@/lib/media-store";
import { MediaPicker } from "./MediaPicker";
import type { MediaView } from "./shared";

type PickerMode = null | "hero" | "poster" | "gallery";

export function SiteImagesEditor({ initial, items: initialItems, messages }: { initial: SiteImages; items: MediaView[]; messages: Dictionary }) {
  const t = createTranslator(messages);
  const [site, setSite] = useState(initial);
  const [items, setItems] = useState(initialItems);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState<PickerMode>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  const byId = new Map(items.map((m) => [m.id, m]));
  const hero = byId.get(site.hero);
  const poster = byId.get(site.videoPoster);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: Partial<SiteImages>) {
    setSite((s) => ({ ...s, ...next }));
    setDirty(true);
    setSaved(false);
  }

  function setFocusFromClick(e: MouseEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - box.left) / box.width) * 100);
    const y = Math.round(((e.clientY - box.top) / box.height) * 100);
    change({ heroFocus: { x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) } });
  }

  function nudgeFocus(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 10 : 2;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    const clamp = (n: number) => Math.min(100, Math.max(0, n));
    change({ heroFocus: { x: clamp(site.heroFocus.x + d[0]), y: clamp(site.heroFocus.y + d[1]) } });
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= site.gallery.length || from === to) return;
    const gallery = [...site.gallery];
    const [moved] = gallery.splice(from, 1);
    gallery.splice(to, 0, moved);
    change({ gallery });
  }

  const dragProps = (index: number) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      setDragIndex(index);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(index));
    },
    onDragOver: (e: DragEvent) => {
      if (dragIndex === null) return;
      e.preventDefault();
      setOverIndex(index);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      if (dragIndex !== null) move(dragIndex, index);
      setDragIndex(null);
      setOverIndex(null);
    },
    onDragEnd: () => {
      setDragIndex(null);
      setOverIndex(null);
    },
  });

  function save() {
    start(async () => {
      setSite(await saveSiteImagesAction(site));
      setDirty(false);
      setSaved(true);
    });
  }

  const overlay = site.heroOverlay / 100;

  return (
    <div className="site-editor">
      {/* Hero background */}
      <section className="card admin-section">
        <div className="section-row">
          <div>
            <h2>{t("admin.site.hero")}</h2>
            <p className="muted">{t("admin.site.heroHelp")}</p>
          </div>
          <button type="button" className="btn btn-outline" onClick={() => setPicker("hero")}>
            {t("admin.site.change")}
          </button>
        </div>
        {hero ? (
          <div
            className="hero-preview"
            role="slider"
            tabIndex={0}
            aria-label={t("admin.site.focus", site.heroFocus.x, site.heroFocus.y)}
            aria-valuetext={t("admin.site.focus", site.heroFocus.x, site.heroFocus.y)}
            aria-valuenow={site.heroFocus.x}
            onClick={setFocusFromClick}
            onKeyDown={nudgeFocus}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.url} alt={hero.alt} style={{ objectPosition: `${site.heroFocus.x}% ${site.heroFocus.y}%` }} draggable={false} />
            <span
              className="hero-preview-overlay"
              style={{
                background: `linear-gradient(90deg, rgba(8,26,52,${overlay}) 0%, rgba(8,26,52,${overlay * 0.62}) 55%, rgba(8,26,52,${overlay * 0.23}) 100%)`,
              }}
            />
            <span className="hero-preview-text">{t("hero.title")}</span>
            <span className="focus-marker" style={{ left: `${site.heroFocus.x}%`, top: `${site.heroFocus.y}%` }} aria-hidden="true" />
          </div>
        ) : null}
        <div className="hero-controls">
          <p className="muted">{t("admin.site.focus", site.heroFocus.x, site.heroFocus.y)}</p>
          <label className="field">
            <span>{t("admin.site.overlay", site.heroOverlay)}</span>
            <input type="range" min={0} max={90} step={1} value={site.heroOverlay} onChange={(e) => change({ heroOverlay: Number(e.target.value) })} />
            <small className="muted">{t("admin.site.overlayHelp")}</small>
          </label>
        </div>
      </section>

      {/* Video cover */}
      <section className="card admin-section">
        <div className="section-row">
          <div>
            <h2>{t("admin.site.poster")}</h2>
          </div>
          <button type="button" className="btn btn-outline" onClick={() => setPicker("poster")}>
            {t("admin.site.change")}
          </button>
        </div>
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="poster-preview" src={poster.url} alt={poster.alt} />
        ) : null}
      </section>

      {/* Gallery */}
      <section className="card admin-section">
        <div className="section-row">
          <div>
            <h2>{t("admin.site.gallery")}</h2>
            <p className="muted">{t("admin.site.galleryHelp")}</p>
          </div>
          <button type="button" className="btn btn-outline" onClick={() => setPicker("gallery")}>
            {t("admin.site.add")}
          </button>
        </div>
        {site.gallery.length === 0 ? (
          <p className="empty">{t("admin.site.galleryEmpty")}</p>
        ) : (
          <ol className="gallery-editor">
            {site.gallery.map((id, i) => {
              const item = byId.get(id);
              if (!item) return null;
              return (
                <li
                  key={id}
                  className={`gallery-item ${dragIndex === i ? "is-dragging" : ""} ${overIndex === i && dragIndex !== i ? "is-over" : ""}`}
                  {...dragProps(i)}
                >
                  <span className="drag-handle" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt={item.alt} draggable={false} />
                  <span className="gallery-item-label">
                    <strong>{t("admin.site.position", i + 1)}</strong>
                    <span className="muted">{item.title}</span>
                  </span>
                  <span className="gallery-item-actions">
                    <button type="button" className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={t("admin.site.moveUp")} title={t("admin.site.moveUp")}>
                      ↑
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => move(i, i + 1)}
                      disabled={i === site.gallery.length - 1}
                      aria-label={t("admin.site.moveDown")}
                      title={t("admin.site.moveDown")}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => change({ gallery: site.gallery.filter((_, j) => j !== i) })}
                      aria-label={t("admin.site.remove")}
                      title={t("admin.site.remove")}
                    >
                      ×
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className={`save-bar ${dirty ? "" : "is-quiet"}`}>
        <span role="status">{dirty ? t("admin.site.unsaved") : saved ? t("admin.site.saved") : ""}</span>
        <button type="button" className="btn btn-primary" onClick={save} disabled={pending || !dirty}>
          {pending ? t("admin.site.saving") : t("admin.site.save")}
        </button>
      </div>

      <MediaPicker
        t={t}
        open={picker !== null}
        items={items}
        multiple={picker === "gallery"}
        current={picker === "hero" ? site.hero : picker === "poster" ? site.videoPoster : undefined}
        onClose={() => setPicker(null)}
        onSelect={(ids, all) => {
          setItems(all);
          if (picker === "hero") change({ hero: ids[0] });
          if (picker === "poster") change({ videoPoster: ids[0] });
          if (picker === "gallery") change({ gallery: [...site.gallery, ...ids.filter((id) => !site.gallery.includes(id))] });
        }}
      />
    </div>
  );
}
