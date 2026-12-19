import { SiteImagesEditor } from "@/components/admin/media/SiteImagesEditor";
import { pickMessages } from "@/i18n/translate";
import { getAdminI18n } from "@/lib/admin-i18n";
import { getSiteImages, listMediaViews } from "@/lib/media-store";

export default async function SiteImagesPage() {
  const { t, translations } = await getAdminI18n();
  const [site, items] = await Promise.all([getSiteImages(), listMediaViews()]);
  return (
    <>
      <header className="admin-head">
        <h1>{t("admin.site.heading")}</h1>
        <p>{t("admin.site.intro")}</p>
      </header>
      <SiteImagesEditor
        initial={site}
        items={items}
        messages={pickMessages(translations, ["admin.site.", "admin.picker.", "admin.media.", "admin.nav.media", "hero.title"])}
      />
    </>
  );
}
