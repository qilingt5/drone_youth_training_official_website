"use client";

import { useEffect, useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { importTranslationsAction, saveTranslationsAction, type ImportReport, type Rejection } from "@/app/(admin)/admin/actions";
import { placeholdersMatch } from "@/i18n/format";
import { createTranslator, type Dictionary } from "@/i18n/translate";

type Row = { key: string; english: string; translation: string };
type Filter = "all" | "missing" | "issues";
type Status = "ok" | "missing" | "mismatch";

type Props = {
  locale: string;
  locales: { code: string; name: string; dir: "ltr" | "rtl" }[];
  rows: Row[];
  messages: Dictionary;
};

function statusOf(english: string, value: string): Status {
  if (value.trim() === "") return "missing";
  return placeholdersMatch(english, value) ? "ok" : "mismatch";
}

export function TranslationEditor({ locale, locales, rows, messages }: Props) {
  const t = createTranslator(messages);
  const router = useRouter();
  const current = locales.find((l) => l.code === locale)!;

  const initial = useMemo(() => Object.fromEntries(rows.map((r) => [r.key, r.translation])), [rows]);
  const [values, setValues] = useState<Dictionary>(initial);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [report, setReport] = useState<ImportReport | null>(null);
  const [saveResult, setSaveResult] = useState<{ saved: number; rejected: Rejection[] } | null>(null);
  const [importing, startImport] = useTransition();
  const [saving, startSave] = useTransition();

  // When the server sends fresh rows (after import/save), resync local state.
  useEffect(() => {
    setValues(initial);
    setDirty(new Set());
  }, [initial]);

  const translatedCount = rows.filter((r) => statusOf(r.english, values[r.key] ?? "") === "ok").length;
  const percent = rows.length ? Math.round((translatedCount / rows.length) * 100) : 0;

  const needle = search.trim().toLowerCase();
  const visible = rows.filter((r) => {
    const status = statusOf(r.english, values[r.key] ?? "");
    if (filter === "missing" && status !== "missing") return false;
    if (filter === "issues" && status !== "mismatch") return false;
    if (!needle) return true;
    return [r.key, r.english, values[r.key] ?? ""].some((s) => s.toLowerCase().includes(needle));
  });

  function onImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = (event.currentTarget.elements.namedItem("file") as HTMLInputElement).files?.[0];
    if (!file) return;
    setSaveResult(null);
    startImport(async () => {
      let data: unknown;
      try {
        data = JSON.parse(await file.text());
      } catch {
        setReport({ ok: false, badFile: true, imported: 0, unknown: [], rejected: [] });
        return;
      }
      setReport(await importTranslationsAction(locale, data));
      router.refresh();
    });
  }

  function onSave() {
    const changes = Object.fromEntries([...dirty].map((k) => [k, values[k] ?? ""]));
    setReport(null);
    startSave(async () => {
      const result = await saveTranslationsAction(locale, changes);
      setSaveResult(result);
      router.refresh();
    });
  }

  function edit(key: string, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setDirty((d) => new Set(d).add(key));
  }

  const rejectionList = (items: Rejection[]) => (
    <ul className="rejections">
      {items.map((r) => (
        <li key={r.key}>
          <code>{r.key}</code>
          <div className="muted">{r.english}</div>
          <div>{r.translation}</div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="tr-editor">
      <section className="card admin-section tr-toolbar">
        <label className="field">
          <span>{t("admin.tr.locale")}</span>
          <select value={locale} onChange={(e) => router.push(`/admin/translations?locale=${e.target.value}`)}>
            {locales.map((l) => (
              <option key={l.code} value={l.code} lang={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <form onSubmit={onImport} className="tr-import">
          <label className="field">
            <span>{t("admin.tr.file")}</span>
            <input name="file" type="file" accept="application/json,.json" required />
          </label>
          <button className="btn btn-primary" disabled={importing}>
            {importing ? t("admin.tr.importing") : t("admin.tr.import")}
          </button>
        </form>
        <div className="tr-progress">
          <span>{t("admin.tr.progress", translatedCount, rows.length, percent)}</span>
          <progress max={100} value={percent} />
        </div>
      </section>

      {report ? (
        <section className={`alert ${report.ok ? "alert-success" : "alert-error"}`} role="status">
          {report.badFile ? (
            <p>{t("admin.tr.badFile")}</p>
          ) : (
            <>
              <p>{t("admin.tr.imported", current.name, report.imported)}</p>
              {report.unknown.length > 0 ? <p>{t("admin.tr.unknown", report.unknown.length)}</p> : null}
              {report.rejected.length > 0 ? (
                <>
                  <p>{t("admin.tr.mismatch", report.rejected.length)}</p>
                  {rejectionList(report.rejected)}
                </>
              ) : null}
            </>
          )}
        </section>
      ) : null}

      {saveResult ? (
        <section className={`alert ${saveResult.rejected.length ? "alert-error" : "alert-success"}`} role="status">
          <p>{t("admin.tr.saved", current.name, saveResult.saved)}</p>
          {saveResult.rejected.length > 0 ? (
            <>
              <p>{t("admin.tr.mismatch", saveResult.rejected.length)}</p>
              {rejectionList(saveResult.rejected)}
            </>
          ) : null}
        </section>
      ) : null}

      <section className="card admin-section">
        <div className="tr-filters">
          <label className="field">
            <span>{t("admin.tr.filter")}</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
              <option value="all">{t("admin.tr.filter.all")}</option>
              <option value="missing">{t("admin.tr.filter.missing")}</option>
              <option value="issues">{t("admin.tr.filter.issues")}</option>
            </select>
          </label>
          <label className="field grow">
            <span>{t("admin.tr.search")}</span>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <span className="muted">{t("admin.tr.showing", visible.length, rows.length)}</span>
        </div>

        <div className="table-wrap">
          <table className="table tr-table">
            <thead>
              <tr>
                <th>{t("admin.tr.col.key")}</th>
                <th>{t("admin.tr.col.english")}</th>
                <th>{t("admin.tr.col.translation", current.name)}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const value = values[r.key] ?? "";
                const status = statusOf(r.english, value);
                return (
                  <tr key={r.key} className={dirty.has(r.key) ? "is-dirty" : undefined}>
                    <td>
                      <code>{r.key}</code>
                      {r.key.startsWith("content.") ? <div className="pill">{t("admin.tr.contentKey")}</div> : null}
                    </td>
                    <td lang="en" dir="ltr">
                      {r.english}
                    </td>
                    <td>
                      <textarea
                        lang={locale}
                        dir={current.dir}
                        rows={Math.min(6, Math.max(1, Math.ceil(r.english.length / 60)))}
                        value={value}
                        aria-label={t("admin.tr.col.translation", r.key)}
                        onChange={(e) => edit(r.key, e.target.value)}
                      />
                      <span className={`pill pill-${status}`}>
                        {status === "ok"
                          ? t("admin.tr.status.ok")
                          : status === "missing"
                            ? t("admin.tr.status.missing")
                            : t("admin.tr.status.mismatch")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {dirty.size > 0 ? (
        <div className="save-bar">
          <span>{t("admin.tr.unsaved", dirty.size)}</span>
          <button className="btn btn-primary" onClick={onSave} disabled={saving}>
            {saving ? t("admin.tr.saving") : t("admin.tr.save")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
