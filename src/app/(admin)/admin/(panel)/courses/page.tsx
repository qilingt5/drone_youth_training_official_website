import Link from "next/link";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ImageField } from "@/components/admin/media/ImageField";
import { pickMessages } from "@/i18n/translate";
import { listMediaViews } from "@/lib/media-store";
import type { MessageKey } from "@/i18n/en";
import { getAdminI18n } from "@/lib/admin-i18n";
import { listCourses, type Course, type CourseLevel } from "@/lib/store";
import { deleteCourseAction, saveCourseAction } from "../../actions";

const levelKey: Record<CourseLevel, MessageKey> = {
  beginner: "programs.level.beginner",
  intermediate: "programs.level.intermediate",
  advanced: "programs.level.advanced",
};

const blank: Course = {
  id: "",
  title: "",
  summary: "",
  level: "beginner",
  ageMin: 8,
  ageMax: 12,
  sessions: 8,
  durationMin: 60,
  price: "",
  image: "phantom",
  published: false,
};

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ edit?: string; new?: string }> }) {
  const { t, translations } = await getAdminI18n();
  const query = await searchParams;
  const courses = await listCourses();
  const mediaItems = await listMediaViews();
  const thumb = (id: string) => mediaItems.find((m) => m.id === id);
  const editing = query.new ? blank : courses.find((c) => c.id === query.edit);

  return (
    <>
      <header className="admin-head admin-head-row">
        <div>
          <h1>{t("admin.courses.heading")}</h1>
          <p>{t("admin.courses.intro")}</p>
        </div>
        <Link href="/admin/courses?new=1" className="btn btn-primary">
          {t("admin.courses.add")}
        </Link>
      </header>

      {editing ? (
        <section className="card admin-section">
          <h2>{editing.id ? t("admin.courses.edit", editing.title) : t("admin.courses.new")}</h2>
          <form action={saveCourseAction} className="form form-grid">
            <input type="hidden" name="id" value={editing.id} />
            <label className="field field-wide">
              <span>{t("admin.courses.field.title")}</span>
              <input name="title" defaultValue={editing.title} required />
            </label>
            <label className="field field-wide">
              <span>{t("admin.courses.field.summary")}</span>
              <textarea name="summary" rows={3} defaultValue={editing.summary} />
            </label>
            <label className="field">
              <span>{t("admin.courses.field.level")}</span>
              <select name="level" defaultValue={editing.level}>
                {(Object.keys(levelKey) as CourseLevel[]).map((l) => (
                  <option key={l} value={l}>
                    {t(levelKey[l])}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{t("admin.courses.field.price")}</span>
              <input name="price" defaultValue={editing.price} />
            </label>
            <label className="field">
              <span>{t("admin.courses.field.ageMin")}</span>
              <input name="ageMin" type="number" min={4} max={25} defaultValue={editing.ageMin} />
            </label>
            <label className="field">
              <span>{t("admin.courses.field.ageMax")}</span>
              <input name="ageMax" type="number" min={4} max={25} defaultValue={editing.ageMax} />
            </label>
            <label className="field">
              <span>{t("admin.courses.field.sessions")}</span>
              <input name="sessions" type="number" min={1} defaultValue={editing.sessions} />
            </label>
            <label className="field">
              <span>{t("admin.courses.field.duration")}</span>
              <input name="durationMin" type="number" min={15} step={15} defaultValue={editing.durationMin} />
            </label>
            <div className="field-wide">
              <ImageField
                name="image"
                value={editing.image}
                label={t("admin.courses.field.image")}
                items={mediaItems}
                messages={pickMessages(translations, ["admin.picker.", "admin.media.", "admin.courses.chooseImage", "admin.nav.media"])}
              />
            </div>
            <label className="checkbox field-wide">
              <input name="published" type="checkbox" defaultChecked={editing.published} />
              <span>{t("admin.courses.field.published")}</span>
            </label>
            <div className="actions field-wide">
              <button className="btn btn-primary">{t("admin.courses.save")}</button>
              <Link href="/admin/courses" className="btn btn-outline">
                {t("admin.courses.cancel")}
              </Link>
            </div>
          </form>
        </section>
      ) : null}

      <section className="card admin-section">
        {courses.length === 0 ? (
          <p className="empty">{t("admin.courses.empty")}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t("admin.courses.col.title")}</th>
                <th>{t("admin.courses.col.ages")}</th>
                <th>{t("admin.courses.col.status")}</th>
                <th>{t("admin.courses.col.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="course-cell">
                      {thumb(c.image) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="row-thumb" src={thumb(c.image)!.url} alt="" />
                      ) : null}
                      <div>
                        <strong>{c.title}</strong>
                        <div className="muted">{t(levelKey[c.level])}</div>
                      </div>
                    </div>
                  </td>
                  <td>{t("programs.ages", c.ageMin, c.ageMax)}</td>
                  <td>
                    <span className={c.published ? "pill pill-ok" : "pill"}>
                      {c.published ? t("admin.courses.published") : t("admin.courses.draft")}
                    </span>
                  </td>
                  <td className="row-actions">
                    <Link href={`/admin/courses?edit=${encodeURIComponent(c.id)}`} className="btn btn-sm btn-outline">
                      {t("admin.courses.editShort")}
                    </Link>
                    <form action={deleteCourseAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmButton
                        className="btn btn-sm btn-danger"
                        label={t("admin.courses.delete")}
                        confirm={t("admin.confirmDelete", c.title)}
                      />
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
