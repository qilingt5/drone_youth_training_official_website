import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { UploadError, addUpload, mediaUrl } from "@/lib/media-store";
import { revalidatePath } from "next/cache";

/**
 * Media upload endpoint used by the drag-and-drop uploader. One file per
 * request (multipart field "file"), so the browser can show per-file progress.
 */
export async function POST(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  // Reject cross-site requests: the browser always sends Origin on POST.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "invalid" }, { status: 400 });

  try {
    const item = await addUpload(file.name, Buffer.from(await file.arrayBuffer()));
    revalidatePath("/admin", "layout");
    return NextResponse.json({ item: { ...item, url: mediaUrl(item) } });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.code }, { status: 422 });
    throw err;
  }
}
