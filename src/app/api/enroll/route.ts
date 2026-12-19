import { NextResponse } from "next/server";
import { validateInquiry } from "@/lib/inquiry";
import { addInquiry } from "@/lib/store";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, errors: {} }, { status: 400 });
  }
  // Honeypot field: real users never fill it in.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }
  const { value, errors } = validateInquiry(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }
  const { consent: _consent, ...record } = value;
  await addInquiry(record);
  return NextResponse.json({ ok: true });
}
