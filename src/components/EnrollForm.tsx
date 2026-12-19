"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createTranslator, type Dictionary } from "@/i18n/translate";
import { validateInquiry, type InquiryErrors } from "@/lib/inquiry";

type Props = {
  locale: string;
  messages: Dictionary;
  ageMin: number;
  ageMax: number;
  programs: { id: string; title: string }[];
};

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "success"; name: string } | { kind: "error" } | { kind: "invalid" };

export function EnrollForm({ locale, messages, ageMin, ageMax, programs }: Props) {
  const t = createTranslator(messages);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [program, setProgram] = useState("");

  // Pre-select a program when arriving from a program card (?program=id).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("program");
    if (wanted && programs.some((p) => p.id === wanted)) setProgram(wanted);
  }, [programs]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const payload = { ...data, consent: data.consent === "on", locale };
    const check = validateInquiry(payload);
    setErrors(check.errors);
    if (Object.keys(check.errors).length > 0) {
      setStatus({ kind: "invalid" });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; errors?: InquiryErrors };
      if (json.ok) {
        setStatus({ kind: "success", name: check.value.guardianName });
        form.reset();
        setProgram("");
      } else {
        setErrors(json.errors ?? {});
        setStatus({ kind: res.status === 422 ? "invalid" : "error" });
      }
    } catch {
      setStatus({ kind: "error" });
    }
  }

  if (status.kind === "success") {
    return (
      <p className="alert alert-success" role="status">
        {t("enroll.success", status.name, 2)}
      </p>
    );
  }

  const field = (name: keyof InquiryErrors) => (errors[name] ? "field field-error" : "field");

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <p className="note">{t("enroll.childNote")}</p>
      <div className="form-grid">
        <label className={field("guardianName")}>
          <span>{t("enroll.guardianName")}</span>
          <input name="guardianName" autoComplete="name" required aria-invalid={errors.guardianName ?? undefined} />
        </label>
        <label className={field("email")}>
          <span>{t("enroll.email")}</span>
          <input name="email" type="email" autoComplete="email" required aria-invalid={errors.email ?? undefined} />
        </label>
        <label className="field">
          <span>{t("enroll.phone")}</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className={field("studentAge")}>
          <span>{t("enroll.studentAge")}</span>
          <input name="studentAge" type="number" min={ageMin} max={ageMax} required aria-invalid={errors.studentAge ?? undefined} />
          {errors.studentAge ? <small>{t("enroll.ageRange", ageMin, ageMax)}</small> : null}
        </label>
        <label className="field field-wide">
          <span>{t("enroll.program")}</span>
          <select name="program" value={program} onChange={(e) => setProgram(e.target.value)}>
            <option value="">{t("enroll.programAny")}</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
            <option value="school-partnership">{t("enroll.programSchool")}</option>
          </select>
        </label>
        <label className="field field-wide">
          <span>{t("enroll.message")}</span>
          <textarea name="message" rows={4} />
        </label>
        {/* Honeypot: hidden from people, tempting to bots. */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <label className={`checkbox field-wide ${errors.consent ? "field-error" : ""}`}>
          <input name="consent" type="checkbox" required aria-invalid={errors.consent ?? undefined} />
          <span>{t("enroll.consent")}</span>
        </label>
      </div>
      {status.kind === "invalid" ? (
        <p className="alert alert-error" role="alert">
          {t("enroll.invalid")}
        </p>
      ) : null}
      {status.kind === "error" ? (
        <p className="alert alert-error" role="alert">
          {t("enroll.error")}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? t("enroll.submitting") : t("enroll.submit")}
      </button>
    </form>
  );
}
