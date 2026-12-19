import Link from "next/link";
import { translatableLocales } from "@/i18n/config";
import { loadEnglishSource } from "@/lib/english-source";
import { getAdminI18n } from "@/lib/admin-i18n";
import { coverage } from "@/lib/coverage";
import { listCourses, listInquiries, readTranslations } from "@/lib/store";

export default async function DashboardPage() {
  const { t, locale } = await getAdminI18n();
  const [courses, inquiries] = await Promise.all([listCourses(), listInquiries()]);
  const english = await loadEnglishSource();
  const rows = await Promise.all(
    translatableLocales.map(async (l) => ({ ...l, ...coverage(english, await readTranslations(l.code)) })),
  );
  const fresh = inquiries.filter((i) => i.status === "new").length;
  const dateFmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

  return (
    <>
      <header className="admin-head">
        <h1>{t("admin.dashboard.heading")}</h1>
        <p>{t("admin.dashboard.welcome")}</p>
      </header>
      <div className="stat-cards">
        <Link href="/admin/courses" className="card stat-card">
          {t("admin.dashboard.courses", courses.length, courses.filter((c) => c.published).length)}
        </Link>
        <Link href="/admin/inquiries" className="card stat-card">
          {t("admin.dashboard.inquiries", inquiries.length, fresh)}
        </Link>
      </div>
      <section className="card admin-section">
        <h2>{t("admin.dashboard.coverage")}</h2>
        <ul className="coverage-list">
          {rows.map((r) => (
            <li key={r.code}>
              <Link href={`/admin/translations?locale=${r.code}`}>{t("admin.dashboard.coverageRow", r.name, r.percent)}</Link>
              <progress max={100} value={r.percent} aria-label={r.name} />
            </li>
          ))}
        </ul>
      </section>
      <section className="card admin-section">
        <h2>{t("admin.dashboard.recent")}</h2>
        {inquiries.length === 0 ? (
          <p className="empty">{t("admin.dashboard.none")}</p>
        ) : (
          <ul className="recent-list">
            {inquiries.slice(0, 5).map((i) => (
              <li key={i.id}>
                <strong>{i.guardianName}</strong> <span className="muted">{dateFmt.format(new Date(i.createdAt))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
