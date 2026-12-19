"use client";

import type { Translate } from "@/i18n/translate";
import type { MediaView } from "./shared";

type Props = {
  items: MediaView[];
  selected: string[];
  onToggle: (id: string) => void;
  t: Translate;
  /** Label for the grid (already translated). */
  label: string;
};

/** Thumbnail grid of library items; selected items get a check mark. */
export function MediaGrid({ items, selected, onToggle, t, label }: Props) {
  if (items.length === 0) return <p className="empty">{t("admin.media.empty")}</p>;
  return (
    <ul className="media-grid" aria-label={label}>
      {items.map((item) => {
        const isSelected = selected.includes(item.id);
        return (
          <li key={item.id}>
            <button
              type="button"
              className={`media-tile ${isSelected ? "is-selected" : ""}`}
              aria-pressed={isSelected}
              title={item.title}
              onClick={() => onToggle(item.id)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.alt || item.title} loading="lazy" />
              {item.usage.length > 0 ? <span className="tile-badge">{t("admin.media.usedIn")}</span> : null}
              {isSelected ? <span className="tile-check" aria-hidden="true" /> : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
