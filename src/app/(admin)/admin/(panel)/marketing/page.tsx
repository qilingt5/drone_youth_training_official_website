import { getAdminI18n } from "@/lib/admin-i18n";
import { listInquiries } from "@/lib/store";

const factors = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const metrics = [1, 2, 3, 4, 5] as const;

export default async function MarketingPage() {
  const { t } = await getAdminI18n();
  const inquiries = await listInquiries();
  const contacted = inquiries.filter((i) => i.status === "contacted").length;
  const percent = inquiries.length ? Math.round((contacted / inquiries.length) * 100) : 0;

  return (
    <>
      <header className="admin-head">
        <h1>{t("admin.mk.heading")}</h1>
        <p>{t("admin.mk.intro")}</p>
      </header>
      <section className="admin-section">
        <h2>{t("admin.mk.factors")}</h2>
        <div className="playbook">
          {factors.map((n) => (
            <article key={n} className="card playbook-item">
              <h3>{t(`admin.mk.f${n}.title`)}</h3>
              <p>{t(`admin.mk.f${n}.body`)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="card admin-section">
        <h2>{t("admin.mk.metrics")}</h2>
        <ul className="check-list">
          {metrics.map((n) => (
            <li key={n}>{t(`admin.mk.m${n}`)}</li>
          ))}
        </ul>
        <p className="note">{t("admin.mk.live", inquiries.length, contacted, percent)}</p>
      </section>
    </>
  );
}
