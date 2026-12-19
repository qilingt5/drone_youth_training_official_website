/**
 * Downloads every photo listed in src/content/media.ts from Wikimedia Commons
 * into public/photos/<id>.jpg, so the site serves them itself.
 *
 *   npm run photos:download            download missing photos
 *   npm run photos:download -- --force re-download all of them
 *
 * It follows Wikimedia's guidance for automated clients: one request at a
 * time, standard thumbnail widths only (via Special:FilePath), a descriptive
 * User-Agent, and backing off when the server answers 429 Too Many Requests.
 * Also writes public/photos/CREDITS.md with each photo's author and license.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { builtinPhotos, downloadWidth, remotePhotoUrl, type BuiltinPhoto } from "../src/content/media";

const OUT_DIR = path.join(process.cwd(), "public", "photos");
const USER_AGENT = "SkywardDronePhotoDownloader/1.0 (one-off download of credited Commons photos for a website)";
const force = process.argv.includes("--force");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function exists(file: string) {
  return fs.access(file).then(() => true, () => false);
}

async function download(photo: BuiltinPhoto, file: string): Promise<void> {
  const url = remotePhotoUrl(photo, downloadWidth(photo));
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, redirect: "follow" });
    if (res.status === 429 || res.status >= 500) {
      const wait = Math.max(Number(res.headers.get("retry-after")) || 0, 15 * attempt) * 1000;
      console.log(`  ${res.status}, waiting ${wait / 1000}s before retry ${attempt}/5`);
      await res.body?.cancel();
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error(`not a JPEG (${res.headers.get("content-type")})`);
    await fs.writeFile(file, bytes);
    console.log(`  saved ${path.relative(process.cwd(), file)} (${Math.round(bytes.length / 1024)} KB)`);
    return;
  }
  throw new Error("still rate-limited after 5 attempts");
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const failures: string[] = [];
  for (const photo of builtinPhotos) {
    const file = path.join(OUT_DIR, `${photo.id}.jpg`);
    if (!force && (await exists(file))) {
      console.log(`✓ ${photo.id} (already downloaded)`);
      continue;
    }
    console.log(`↓ ${photo.id}: ${photo.commonsFile}`);
    try {
      await download(photo, file);
    } catch (err) {
      failures.push(photo.id);
      console.error(`✗ ${photo.id}: ${(err as Error).message}`);
    }
    await sleep(1500); // be polite: one request every ~1.5 s
  }

  const credits = [
    "# Photo credits",
    "",
    "Freely licensed photographs from Wikimedia Commons. Attribution is required for CC BY and CC BY-SA images.",
    "",
    ...builtinPhotos.map(
      (p) => `- \`${p.id}.jpg\`: [${p.title}](${p.credit.sourceUrl}) by ${p.credit.author}, [${p.credit.license}](${p.credit.licenseUrl})`,
    ),
    "",
  ].join("\n");
  await fs.writeFile(path.join(OUT_DIR, "CREDITS.md"), credits, "utf8");

  if (failures.length) {
    console.error(`\n${failures.length} photo(s) not downloaded: ${failures.join(", ")}. They will load from Wikimedia until you re-run this script.`);
    process.exit(1);
  }
  console.log("\nAll photos downloaded. The site now serves them from /photos/.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
