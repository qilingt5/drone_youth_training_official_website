import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { locales } from "@/i18n/config";
import { getAdminI18n } from "@/lib/admin-i18n";
import { listCourses, listInquiries } from "@/lib/store";
import { deleteInquiryAction, setInquiryStatusAction } from "../../actions";

export default async function InquiriesPage() {
  const { t, locale } = await getAdminI18n();
  const [inquiries, courses] = await Promise.all([listInquiries(), listCourses()]);
  const dateFmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  const programName = (id: string) =>
    id === "school-partnership"
      ? t("enroll.programSchool")
      : (courses.find((c) => c.id === id)?.title ?? (id || t("enroll.programAny")));
  const languageName = (code: string) => locales.find((l) => l.code === code)?.name ?? code;

  return (
    <>
      <header className="admin-head">
        <h1>{t("admin.inquiries.heading")}</h1>
      </header>
      <section className="card admin-section">
        {inquiries.length === 0 ? (
          <p className="empty">{t("admin.inquiries.empty")}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t("admin.inquiries.col.date")}</th>
                  <th>{t("admin.inquiries.col.guardian")}</th>
                  <th>{t("admin.inquiries.col.contact")}</th>
                  <th>{t("admin.inquiries.col.age")}</th>
                  <th>{t("admin.inquiries.col.program")}</th>
                  <th>{t("admin.inquiries.col.locale")}</th>
                  <th>{t("admin.inquiries.col.status")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {inquiries.map((i) => (
                  <tr key={i.id}>
                    <td className="nowrap">{dateFmt.format(new Date(i.createdAt))}</td>
                    <td>
                      <strong>{i.guardianName}</strong>
                      {i.message ? <p className="muted pre">{i.message}</p> : null}
                    </td>
                    <td>
                      <a href={`mailto:${i.email}`}>{i.email}</a>
                      {i.phone ? <div className="muted">{i.phone}</div> : null}
                    </td>
                    <td>{i.studentAge}</td>
                    <td>{programName(i.program)}</td>
                    <td>{languageName(i.locale)}</td>
                    <td>
                      <span className={i.status === "new" ? "pill pill-new" : "pill pill-ok"}>
                        {i.status === "new" ? t("admin.inquiries.status.new") : t("admin.inquiries.status.contacted")}
                      </span>
                    </td>
                    <td className="row-actions">
                      <form action={setInquiryStatusAction}>
                        <input type="hidden" name="id" value={i.id} />
                        <input type="hidden" name="status" value={i.status === "new" ? "contacted" : "new"} />
                        <button className="btn btn-sm btn-outline">
                          {i.status === "new" ? t("admin.inquiries.markContacted") : t("admin.inquiries.markNew")}
                        </button>
                      </form>
                      <form action={deleteInquiryAction}>
                        <input type="hidden" name="id" value={i.id} />
                        <ConfirmButton
                          className="btn btn-sm btn-danger"
                          label={t("admin.inquiries.delete")}
                          confirm={t("admin.confirmDelete", i.guardianName)}
                        />
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
