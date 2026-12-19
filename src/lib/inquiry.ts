/** Shared validation for the trial-class enquiry form (client + server). */
export const INQUIRY_AGE_MIN = 8;
export const INQUIRY_AGE_MAX = 18;

export type InquiryInput = {
  guardianName: string;
  email: string;
  phone: string;
  studentAge: number;
  program: string;
  message: string;
  consent: boolean;
  locale: string;
};

export type InquiryErrors = Partial<Record<keyof InquiryInput, true>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInquiry(raw: Partial<Record<keyof InquiryInput, unknown>>): { value: InquiryInput; errors: InquiryErrors } {
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const value: InquiryInput = {
    guardianName: str(raw.guardianName, 120),
    email: str(raw.email, 200),
    phone: str(raw.phone, 40),
    studentAge: Number(raw.studentAge),
    program: str(raw.program, 80),
    message: str(raw.message, 2000),
    consent: raw.consent === true || raw.consent === "on" || raw.consent === "true",
    locale: str(raw.locale, 10) || "en",
  };
  const errors: InquiryErrors = {};
  if (value.guardianName.length < 2) errors.guardianName = true;
  if (!EMAIL.test(value.email)) errors.email = true;
  if (!Number.isInteger(value.studentAge) || value.studentAge < INQUIRY_AGE_MIN || value.studentAge > INQUIRY_AGE_MAX) {
    errors.studentAge = true;
  }
  if (!value.consent) errors.consent = true;
  return { value, errors };
}
