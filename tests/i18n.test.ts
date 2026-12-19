import { test } from "node:test";
import assert from "node:assert/strict";
import { format, placeholderSignature, placeholdersMatch } from "../src/i18n/format";
import { createTranslator } from "../src/i18n/translate";
import { en } from "../src/i18n/en";
import { buildEnglishExport } from "../src/i18n/export";

test("format renders %s, %d and %%", () => {
  assert.equal(format("Hello, %s!", "Ana"), "Hello, Ana!");
  assert.equal(format("%d students", 24), "24 students");
  assert.equal(format("%d students", "7.9"), "7 students");
  assert.equal(format("100%% safe"), "100% safe");
  assert.equal(format("Ages %d–%d", 8, 18), "Ages 8–18");
});

test("format supports positional arguments", () => {
  assert.equal(format("%2$s before %1$s", "B", "A"), "A before B");
});

test("format tolerates missing arguments", () => {
  assert.equal(format("Hi %s and %s", "A"), "Hi A and ");
});

test("placeholder signatures compare regardless of order", () => {
  assert.deepEqual(placeholderSignature("© %d %s"), ["1:d", "2:s"]);
  assert.ok(placeholdersMatch("© %d %s", "%2$s © %1$d"));
  assert.ok(!placeholdersMatch("1:%d", "1:%s"));
  assert.ok(!placeholdersMatch("Hello %s", "Hola"));
});

test("translator falls back to English and rejects broken translations", () => {
  const t = createTranslator({ "nav.gallery": "Galería", "stats.ratioValue": "1:%s" });
  assert.equal(t("nav.gallery"), "Galería");
  assert.equal(t("nav.faq"), en["nav.faq"]);
  assert.equal(t("stats.ratioValue", 6), "1:6");
});

test("content strings render literal percent signs verbatim", () => {
  const t = createTranslator({});
  assert.equal(t.content("content.course.x.title", "100% hands-on %s"), "100% hands-on %s");
});

test("en.json export includes UI strings and course content", () => {
  const out = buildEnglishExport([
    { id: "demo", title: "Demo", summary: "Sum", level: "beginner", ageMin: 8, ageMax: 10, sessions: 1, durationMin: 60, price: "", image: "", published: true },
  ]);
  assert.equal(out["hero.title"], en["hero.title"]);
  assert.equal(out["content.course.demo.title"], "Demo");
  assert.equal(out["content.course.demo.summary"], "Sum");
});
