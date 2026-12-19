import type { Metadata } from "next";
import Link from "next/link";
import "../../globals.css";
import { locales, localeDir } from "@/i18n/config";
import { photoPage, photoTitle, photosInUse } from "@/content/media";
import { loadLocale } from "@/lib/i18n-server";
import { listCourses } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { t } = await loadLocale((await params).locale);
  return {
    title: t("meta.title", t("brand.name")),
    description: t("meta.description"),
    alternates: { languages: Object.fromEntries(locales.map((l) => [l.code, `/${l.code}`])) },
  };
}

const sections = [
  { id: "programs", key: "nav.programs" },
  { id: "value", key: "nav.value" },
  { id: "curriculum", key: "nav.curriculum" },
  { id: "safety", key: "nav.safety" },
  { id: "gallery", key: "nav.gallery" },
  { id: "faq", key: "nav.faq" },
] as const;

export default async function SiteLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale, t } = await loadLocale((await params).locale);
  const current = locales.find((l) => l.code === locale)!;
  const photos = photosInUse((await listCourses()).filter((c) => c.published).map((c) => c.image));

  return (
    <html lang={locale} dir={localeDir(locale)}>
      <body>
        <a className="skip-link" href="#main">
          {t("nav.skip")}
        </a>
        <header className="site-header">
          <div className="container header-inner">
            <Link href={`/${locale}`} className="logo" aria-label={t("nav.home", t("brand.name"))}>
              <span className="logo-mark" aria-hidden="true" />
              <span>{t("brand.short")}</span>
            </Link>
            <nav aria-label={t("nav.main")} className="main-nav">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {t(s.key)}
                </a>
              ))}
            </nav>
            <details className="lang-switch">
              <summary aria-label={t("nav.language")}>
                <span className="globe" aria-hidden="true" />{current.name}
              </summary>
              <ul>
                {locales.map((l) => (
                  <li key={l.code}>
                    <Link href={`/${l.code}`} hrefLang={l.code} lang={l.code} aria-current={l.code === locale ? "true" : undefined}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
            <a href="#enroll" className="btn btn-primary btn-sm">
              {t("nav.enroll")}
            </a>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="container footer-grid">
            <div>
              <p className="logo">
                <span className="logo-mark" aria-hidden="true" />
                <span>{t("brand.name")}</span>
              </p>
              <p>{t("footer.tagline")}</p>
              <p>{t("footer.contact", "hello@example.org")}</p>
            </div>
            <div className="footer-notes">
              <p>{t("footer.civilian")}</p>
              <p>{t("footer.media")}</p>
              <details className="credits">
                <summary>{t("footer.photoCredits")}</summary>
                <ul>
                  {photos.map((p) => (
                    <li key={p.file}>
                      <a href={photoPage(p)} target="_blank" rel="noopener noreferrer">
                        {photoTitle(p)}
                      </a>{" "}
                      {t("footer.creditBy", p.author)}{" "}
                      <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer license">
                        {p.license}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
              <p>
                <Link href="/admin">{t("footer.admin")}</Link> · <a href="#main">{t("ui.backToTop")}</a>
              </p>
            </div>
          </div>
          <p className="container copyright">{t("footer.rights", new Date().getFullYear(), t("brand.name"))}</p>
        </footer>
      </body>
    </html>
  );
}
