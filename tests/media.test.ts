import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

// Use a throwaway data directory; must be set before the store modules load.
let dir = "";
let store: typeof import("../src/lib/media-store");

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "skyward-media-"));
  process.env.DATA_DIR = dir;
  store = await import("../src/lib/media-store");
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
});

async function photoWithGps(width: number, height: number): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: { r: 30, g: 120, b: 200 } } })
    .jpeg()
    .withExif({ IFD3: { GPSLatitudeRef: "N", GPSLatitude: "51/1 30/1 0/1" } })
    .toBuffer();
}

test("library starts with the bundled photos and default site images", async () => {
  const items = await store.listMedia();
  assert.ok(items.some((m) => m.id === "hero" && m.builtin));
  const site = await store.getSiteImages();
  assert.equal(site.hero, "hero");
  assert.equal(site.gallery.length, 6);
});

test("uploads are resized, re-encoded and stripped of location data", async () => {
  const original = await photoWithGps(3200, 1800);
  assert.ok((await sharp(original).metadata()).exif, "fixture should carry EXIF");
  const item = await store.addUpload("Class Photo.JPG", original);
  assert.equal(item.mime, "image/jpeg");
  assert.equal(item.width, 2400);
  assert.equal(item.height, 1350);
  assert.match(item.file!, /^class-photo-[0-9a-f]{6}\.jpg$/);
  const saved = await store.readUpload(item.file!);
  assert.ok(saved);
  assert.equal((await sharp(saved!.bytes).metadata()).exif, undefined);
  assert.equal(store.mediaUrl(item), `/media/${item.file}`);
});

test("non-images and unsafe file names are rejected", async () => {
  await assert.rejects(store.addUpload("notes.jpg", Buffer.from("not an image")), store.UploadError);
  assert.equal(await store.readUpload("../store/media.json"), null);
  assert.equal(await store.readUpload("x.svg"), null);
});

test("site images can be set, and in-use media cannot be deleted", async () => {
  const item = await store.addUpload("hero.png", await sharp({ create: { width: 800, height: 400, channels: 3, background: "#123456" } }).png().toBuffer());
  const site = await store.getSiteImages();
  await store.saveSiteImages({ ...site, hero: item.id, heroFocus: { x: 150, y: -3 }, heroOverlay: 120, gallery: [item.id, "nope", item.id] });
  const saved = await store.getSiteImages();
  assert.equal(saved.hero, item.id);
  assert.deepEqual(saved.heroFocus, { x: 100, y: 0 });
  assert.equal(saved.heroOverlay, 90);
  assert.deepEqual(saved.gallery, [item.id]);

  const blocked = await store.deleteMedia(item.id);
  assert.equal(blocked.ok, false);
  assert.deepEqual(blocked.usage.map((u) => u.kind), ["hero", "gallery"]);

  await store.saveSiteImages({ ...saved, hero: "hero", gallery: [] });
  const done = await store.deleteMedia(item.id);
  assert.equal(done.ok, true);
  assert.equal(await store.getMedia(item.id), undefined);
  await assert.rejects(readFile(path.join(dir, "uploads", item.file!)));
});
