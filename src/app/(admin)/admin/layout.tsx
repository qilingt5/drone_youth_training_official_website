import type { Metadata } from "next";
import "../../globals.css";
import { localeDir } from "@/i18n/config";
import { getAdminI18n } from "@/lib/admin-i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("admin.title", t("brand.short")), robots: { index: false, follow: false } };
}

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getAdminI18n();
  return (
    <html lang={locale} dir={localeDir(locale)}>
      <body className="admin-body">{children}</body>
    </html>
  );
}
