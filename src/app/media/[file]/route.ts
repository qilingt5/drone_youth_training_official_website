import { readUpload } from "@/lib/media-store";

/** Serves files uploaded through the admin Media library. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const found = await readUpload((await params).file);
  if (!found) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(found.bytes), {
    headers: {
      "Content-Type": found.mime,
      // Upload names contain a random suffix and are never reused.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
