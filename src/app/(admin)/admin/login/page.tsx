import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { pickMessages } from "@/i18n/translate";
import { getAdminI18n } from "@/lib/admin-i18n";
import { DEV_PASSWORD, authConfig, isAuthenticated } from "@/lib/auth";

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/admin");
  const { t, translations } = await getAdminI18n();
  const config = authConfig();

  return (
    <main className="login-shell">
      <div className="card login-card">
        <p className="logo">
          <span className="logo-mark" aria-hidden="true" />
          <span>{t("brand.name")}</span>
        </p>
        <h1>{t("admin.login.heading")}</h1>
        {config.configured ? (
          <LoginForm messages={pickMessages(translations, ["admin.login."])} />
        ) : (
          <p className="alert alert-error">{t("admin.login.notConfigured")}</p>
        )}
        {config.usingDevDefaults ? <p className="note">{t("admin.login.devHint", DEV_PASSWORD)}</p> : null}
      </div>
    </main>
  );
}
