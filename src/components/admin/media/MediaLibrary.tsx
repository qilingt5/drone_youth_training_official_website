"use client";

import { useEffect, useState, useTransition } from "react";
import { deleteMediaAction, placeMediaAction, updateMediaAction } from "@/app/(admin)/admin/actions";
import { createTranslator, type Dictionary } from "@/i18n/translate";
import { Dropzone } from "./Dropzone";
import { MediaGrid } from "./MediaGrid";
import { usageLabel, type MediaView, type Usage } from "./shared";

type Filter = "all" | "used" | "unused" | "uploads";
type Fields = { title: string; alt: string; author: string; license: string; licenseUrl: string; sourceUrl: string };

const fieldsOf = (m: MediaView): Fields => ({
  title: m.title,
  alt: m.alt,
  author: m.credit?.author ?? "",
  license: m.credit?.license ?? "",
  licenseUrl: m.credit?.licenseUrl ?? "",
  sourceUrl: m.credit?.sourceUrl ?? "",
});

export function MediaLibrary({ initialItems, messages, locale }: { initialItems: MediaView[]; messages: Dictionary; locale: string }) {
  const t = createTranslator(messages);
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string; usage?: Usage[] } | null>(null);
  const [pending, start] = useTransition();

  const selected = items.find((m) => m.id === selectedId) ?? null;

  useEffect(() => {
    setFields(selected ? fieldsOf(selected) : null);
    setNotice(null);
    // Only reset the form when a different item is selected.
  }, [selectedId]);

  const needle = search.trim().toLowerCase();
  const visible = items.filter((m) => {
    if (filter === "used" && m.usage.length === 0) return false;
    if (filter === "unused" && m.usage.length > 0) return false;
    if (filter === "uploads" && m.builtin) return false;
    return !needle || [m.title, m.alt, m.originalName].some((v) => v.toLowerCase().includes(needle));
  });

  const dateFmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const is = (kind: Usage["kind"]) => selected?.usage.some((u) => u.kind === kind) ?? false;

  function save() {
    if (!selected || !fields) return;
    start(async () => {
      setItems(await updateMediaAction(selected.id, fields));
      setNotice({ kind: "ok", text: t("admin.media.saved") });
    });
  }

  function place(slot: "hero" | "poster" | "gallery") {
    if (!selected) return;
    start(async () => {
      setItems(await placeMediaAction(selected.id, slot));
      setNotice({ kind: "ok", text: t("admin.media.applied") });
    });
  }

  function remove() {
    if (!selected || !window.confirm(t("admin.media.confirmDelete", selected.title))) return;
    const title = selected.title;
    start(async () => {
      const result = await deleteMediaAction(selected.id);
      setItems(result.items);
      if (result.ok) {
        setSelectedId(null);
        setNotice({ kind: "ok", text: t("admin.media.deleted", title) });
      } else {
        setNotice({ kind: "error", text: t("admin.media.inUse"), usage: result.usage });
      }
    });
  }

  const input = (key: keyof Fields, label: string, type: "text" | "url" = "text") => (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={fields?.[key] ?? ""} onChange={(e) => setFields((f) => (f ? { ...f, [key]: e.target.value } : f))} />
    </label>
  );

  return (
    <div className="media-library">
      <div className="media-main">
        <div className="media-toolbar">
          <label className="field">
            <span>{t("admin.media.filter")}</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
              <option value="all">{t("admin.media.filter.all")}</option>
              <option value="used">{t("admin.media.filter.used")}</option>
              <option value="unused">{t("admin.media.filter.unused")}</option>
              <option value="uploads">{t("admin.media.filter.uploads")}</option>
            </select>
          </label>
          <label className="field grow">
            <span>{t("admin.media.search")}</span>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <span className="muted">{t("admin.media.count", visible.length)}</span>
        </div>
        <Dropzone
          t={t}
          onUploaded={(item) => {
            setItems((all) => [item, ...all]);
            setSelectedId(item.id);
          }}
        >
          <MediaGrid
            items={visible}
            selected={selectedId ? [selectedId] : []}
            onToggle={(id) => setSelectedId((cur) => (cur === id ? null : id))}
            t={t}
            label={t("admin.media.heading")}
          />
        </Dropzone>
      </div>

      <aside className="media-details card" aria-label={t("admin.media.details")}>
        {!selected || !fields ? (
          <p className="muted">{t("admin.media.select")}</p>
        ) : (
          <>
            <div className="details-head">
              <h2>{t("admin.media.details")}</h2>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setSelectedId(null)}>
                {t("admin.media.close")}
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="details-preview" src={selected.url} alt={selected.alt} />
            <dl className="details-meta">
              <dd>
                <strong>{selected.originalName}</strong>
              </dd>
              <dd>{t("admin.media.dimensions", selected.width, selected.height)}</dd>
              {selected.size > 0 ? <dd>{t("admin.media.size", Math.max(1, Math.round(selected.size / 1024)))}</dd> : null}
              <dd>{selected.builtin ? t("admin.media.builtin") : t("admin.media.uploadedOn", dateFmt.format(new Date(selected.createdAt)))}</dd>
              <dd>
                <a href={selected.url} target="_blank" rel="noopener noreferrer">
                  {t("admin.media.view")}
                </a>
              </dd>
            </dl>

            <div className="details-actions">
              <button type="button" className="btn btn-sm btn-primary" disabled={pending || is("hero")} onClick={() => place("hero")}>
                {is("hero") ? t("admin.media.isHero") : t("admin.media.setHero")}
              </button>
              <button type="button" className="btn btn-sm btn-outline" disabled={pending || is("poster")} onClick={() => place("poster")}>
                {is("poster") ? t("admin.media.isPoster") : t("admin.media.setPoster")}
              </button>
              <button type="button" className="btn btn-sm btn-outline" disabled={pending || is("gallery")} onClick={() => place("gallery")}>
                {is("gallery") ? t("admin.media.inGallery") : t("admin.media.addGallery")}
              </button>
            </div>

            <div className="details-usage">
              <h3>{t("admin.media.usedIn")}</h3>
              {selected.usage.length === 0 ? (
                <p className="muted">{t("admin.media.notUsed")}</p>
              ) : (
                <ul>
                  {selected.usage.map((u, i) => (
                    <li key={i}>{usageLabel(t, u)}</li>
                  ))}
                </ul>
              )}
            </div>

            {notice ? (
              <div className={`alert ${notice.kind === "ok" ? "alert-success" : "alert-error"}`} role="status">
                <p>{notice.text}</p>
                {notice.usage ? (
                  <ul>
                    {notice.usage.map((u, i) => (
                      <li key={i}>{usageLabel(t, u)}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              {input("title", t("admin.media.field.title"))}
              <label className="field">
                <span>{t("admin.media.field.alt")}</span>
                <textarea rows={2} value={fields.alt} onChange={(e) => setFields((f) => (f ? { ...f, alt: e.target.value } : f))} />
                <small className="muted">{t("admin.media.altHelp")}</small>
              </label>
              {input("author", t("admin.media.field.author"))}
              {input("license", t("admin.media.field.license"))}
              {input("licenseUrl", t("admin.media.field.licenseUrl"), "url")}
              {input("sourceUrl", t("admin.media.field.sourceUrl"), "url")}
              <button className="btn btn-primary" disabled={pending}>
                {pending ? t("admin.media.saving") : t("admin.media.save")}
              </button>
            </form>
            <button type="button" className="link-button danger-link" onClick={remove} disabled={pending}>
              {t("admin.media.delete")}
            </button>
          </>
        )}
      </aside>
    </div>
  );
}
