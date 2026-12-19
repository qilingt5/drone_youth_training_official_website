import { TranslationEditor } from "@/components/admin/TranslationEditor";
import { defaultLocale, isLocale, translatableLocales, type Locale } from "@/i18n/config";
import { buildEnglishExport } from "@/i18n/export";
import { pickMessages } from "@/i18n/translate";
import { getAdminI18n } from "@/lib/admin-i18n";
import { listCourses, readTranslations } from "@/lib/store";

export default async function TranslationsPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const { t, translations: adminTranslations } = await getAdminI18n();
  const requested = (await searchParams).locale ?? "";
  const target: Locale = isLocale(requested) && requested !== defaultLocale ? requested : translatableLocales[0].code;

  const english = buildEnglishExport(await listCourses());
  const translations = await readTranslations(target);
  const rows = Object.entries(english).map(([key, text]) => ({ key, english: text, translation: translations[key] ?? "" }));

  return (
    <>
      <header className="admin-head">
        <h1>{t("admin.tr.heading")}</h1>
        <p>{t("admin.tr.intro")}</p>
        <ol className="steps">
          <li>{t("admin.tr.step1")}</li>
          <li>{t("admin.tr.step2", "%s", "%d", "%1$s")}</li>
          <li>{t("admin.tr.step3")}</li>
        </ol>
        <a href="/admin/en.json" className="btn btn-outline" download>
          {t("admin.tr.download")}
        </a>
      </header>
      <TranslationEditor
        key={target}
        locale={target}
        locales={translatableLocales.map((l) => ({ code: l.code, name: l.name, dir: l.dir }))}
        rows={rows}
        messages={pickMessages(adminTranslations, ["admin.tr."])}
      />
    </>
  );
}
