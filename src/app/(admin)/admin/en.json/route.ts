import { NextResponse } from "next/server";
import { serializeExport } from "@/i18n/export";
import { loadEnglishSource } from "@/lib/english-source";
import { isAuthenticated } from "@/lib/auth";

/** Same output as `npm run i18n:export`, downloadable from the admin panel. */
export async function GET() {
  if (!(await isAuthenticated())) return new NextResponse("Unauthorized", { status: 401 });
  const body = serializeExport(await loadEnglishSource());
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="en.json"',
      "Cache-Control": "no-store",
    },
  });
}
