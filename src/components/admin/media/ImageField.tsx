"use client";

import { useState } from "react";
import { createTranslator, type Dictionary } from "@/i18n/translate";
import { MediaPicker } from "./MediaPicker";
import type { MediaView } from "./shared";

/** Form field that stores a media-library id, chosen from the picker. */
export function ImageField({ name, value, label, items: initialItems, messages }: { name: string; value: string; label: string; items: MediaView[]; messages: Dictionary }) {
  const t = createTranslator(messages);
  const [id, setId] = useState(value);
  const [items, setItems] = useState(initialItems);
  const [open, setOpen] = useState(false);
  const item = items.find((m) => m.id === id);

  return (
    <div className="field image-field">
      <span>{label}</span>
      <input type="hidden" name={name} value={id} />
      <div className="image-field-row">
        {item ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt={item.alt} />
        ) : (
          <span className="image-field-empty">{t("admin.picker.none")}</span>
        )}
        <span className="muted">{item?.title}</span>
        <button type="button" className="btn btn-sm btn-outline" onClick={() => setOpen(true)}>
          {t("admin.courses.chooseImage")}
        </button>
      </div>
      <MediaPicker
        t={t}
        open={open}
        items={items}
        current={id}
        onClose={() => setOpen(false)}
        onSelect={(ids, all) => {
          setItems(all);
          setId(ids[0]);
        }}
      />
    </div>
  );
}
