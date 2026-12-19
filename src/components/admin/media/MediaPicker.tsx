"use client";

import { useEffect, useRef, useState } from "react";
import type { Translate } from "@/i18n/translate";
import { Dropzone } from "./Dropzone";
import { MediaGrid } from "./MediaGrid";
import type { MediaView } from "./shared";

type Props = {
  t: Translate;
  open: boolean;
  items: MediaView[];
  multiple?: boolean;
  /** Pre-selected id (single mode). */
  current?: string;
  onClose: () => void;
  /** Selected ids, plus the library including anything uploaded in the dialog. */
  onSelect: (ids: string[], items: MediaView[]) => void;
};

/** Modal "Choose an image" dialog with its own uploader, like WordPress. */
export function MediaPicker({ t, open, items: initialItems, multiple, current, onClose, onSelect }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState(initialItems);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => setItems(initialItems), [initialItems]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      setSelected(!multiple && current ? [current] : []);
      setSearch("");
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open, multiple, current]);

  const toggle = (id: string) =>
    setSelected((s) => (multiple ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : [id]));

  const needle = search.trim().toLowerCase();
  const visible = needle
    ? items.filter((m) => [m.title, m.alt, m.originalName].some((v) => v.toLowerCase().includes(needle)))
    : items;

  return (
    <dialog
      ref={dialog}
      className="picker"
      onClose={onClose}
      aria-label={multiple ? t("admin.picker.titleMulti") : t("admin.picker.title")}
      // The picker can sit inside another form (e.g. a program): Enter in its
      // search box must not submit that form.
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault();
      }}
    >
      <div className="picker-head">
        <h2>{multiple ? t("admin.picker.titleMulti") : t("admin.picker.title")}</h2>
        <button type="button" className="btn btn-sm btn-outline" onClick={onClose}>
          {t("admin.picker.cancel")}
        </button>
      </div>
      <div className="picker-body">
        <Dropzone
          t={t}
          compact
          onUploaded={(item) => {
            setItems((all) => [item, ...all]);
            setSelected((s) => (multiple ? [...s, item.id] : [item.id]));
          }}
        >
          <label className="field picker-search">
            <span>{t("admin.media.search")}</span>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <MediaGrid items={visible} selected={selected} onToggle={toggle} t={t} label={t("admin.nav.media")} />
        </Dropzone>
      </div>
      <div className="picker-foot">
        <span className="muted">
          {selected.length === 0 ? t("admin.picker.none") : items.find((m) => m.id === selected[selected.length - 1])?.title}
        </span>
        <button
          type="button"
          className="btn btn-primary"
          disabled={selected.length === 0}
          onClick={() => {
            onSelect(selected, items);
            onClose();
          }}
        >
          {multiple ? t("admin.picker.selectMulti", selected.length) : t("admin.picker.select")}
        </button>
      </div>
    </dialog>
  );
}
