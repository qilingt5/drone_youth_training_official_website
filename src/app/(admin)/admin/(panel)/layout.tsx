import Link from "next/link";
import { locales } from "@/i18n/config";
import { getAdminI18n } from "@/lib/admin-i18n";
import { requireAdmin } from "@/lib/auth";
import { logoutAction, setAdminLocaleAction } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const { t, locale } = await getAdminI18n();

  const links = [
    { href: "/admin", label: t("admin.nav.dashboard") },
    { href: "/admin/courses", label: t("admin.nav.courses") },
    { href: "/admin/media", label: t("admin.nav.media") },
    { href: "/admin/site-images", label: t("admin.nav.site") },
    { href: "/admin/inquiries", label: t("admin.nav.inquiries") },
    { href: "/admin/translations", label: t("admin.nav.translations") },
    { href: "/admin/marketing", label: t("admin.nav.marketing") },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <p className="logo">
          <span className="logo-mark" aria-hidden="true" />
          <span>{t("admin.title", t("brand.short"))}</span>
        </p>
        <AdminNav links={links} label={t("admin.nav.label")} />
        <form action={setAdminLocaleAction} className="admin-lang">
          <label className="field">
            <span>{t("admin.nav.language")}</span>
            <select name="locale" defaultValue={locale}>
              {locales.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-sm btn-outline">{t("admin.nav.apply")}</button>
        </form>
        <div className="admin-sidebar-foot">
          <Link href={`/${locale}`} target="_blank">
            {t("admin.nav.viewSite")}
          </Link>
          <form action={logoutAction}>
            <button className="link-button">{t("admin.nav.logout")}</button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
