import { MediaLibrary } from "@/components/admin/media/MediaLibrary";
import { pickMessages } from "@/i18n/translate";
import { getAdminI18n } from "@/lib/admin-i18n";
import { MAX_DIMENSION } from "@/lib/media-config";
import { listMediaViews } from "@/lib/media-store";

export default async function MediaPage() {
  const { t, translations, locale } = await getAdminI18n();
  const items = await listMediaViews();
  return (
    <>
      <header className="admin-head">
        <h1>{t("admin.media.heading")}</h1>
        <p>{t("admin.media.intro", MAX_DIMENSION)}</p>
      </header>
      <MediaLibrary initialItems={items} locale={locale} messages={pickMessages(translations, ["admin.media.", "admin.nav.media"])} />
    </>
  );
}
