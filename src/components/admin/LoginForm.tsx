"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/(admin)/admin/actions";
import { createTranslator, type Dictionary } from "@/i18n/translate";

export function LoginForm({ messages }: { messages: Dictionary }) {
  const t = createTranslator(messages);
  const [state, action, pending] = useActionState(loginAction, { error: false });
  return (
    <form action={action} className="form">
      <label className="field">
        <span>{t("admin.login.password")}</span>
        <input name="password" type="password" autoComplete="current-password" required autoFocus />
      </label>
      {state.error ? (
        <p className="alert alert-error" role="alert">
          {t("admin.login.error")}
        </p>
      ) : null}
      <button className="btn btn-primary" disabled={pending}>
        {t("admin.login.submit")}
      </button>
    </form>
  );
}
