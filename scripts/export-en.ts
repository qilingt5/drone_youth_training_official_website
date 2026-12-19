/**
 * Exports every English string to i18n/en.json for translation.
 *
 *   npm run i18n:export            write i18n/en.json
 *   npm run i18n:export -- --out path/to/en.json
 *   npm run i18n:check             verify without writing (CI-friendly)
 *
 * The check mode fails when:
 *   - code calls t("some.key") with a key that is not in src/i18n/en.ts
 *   - a .tsx file contains literal JSX text (UI text must go through t())
 *   - i18n/en.json is out of date relative to the source strings
 * It also reports keys defined in en.ts that no code references.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { en } from "../src/i18n/en";
import { buildEnglishExport, serializeExport } from "../src/i18n/export";
import { listCourses } from "../src/lib/store";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const outIndex = args.indexOf("--out");
const outFile = path.resolve(ROOT, outIndex >= 0 ? args[outIndex + 1] : "i18n/en.json");

async function walk(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => {
      const full = path.join(dir, e.name);
      return e.isDirectory() ? walk(full) : Promise.resolve([full]);
    }),
  );
  return files.flat().filter((f) => /\.(ts|tsx)$/.test(f));
}

type Problem = { file: string; line: number; message: string };

/** Attributes whose values are user-visible text and must come from t(). */
const TEXT_ATTRIBUTES = new Set(["alt", "title", "placeholder", "aria-label", "aria-description", "label"]);
const HAS_LETTERS = /\p{L}/u;

async function audit(): Promise<{ problems: Problem[]; unused: string[] }> {
  const files = (await walk(path.join(ROOT, "src"))).filter((f) => !f.endsWith(path.join("i18n", "en.ts")));
  const known = new Set(Object.keys(en));
  const used = new Set<string>();
  const problems: Problem[] = [];

  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    const rel = path.relative(ROOT, file);
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const report = (node: ts.Node, message: string) =>
      problems.push({ file: rel, line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1, message });

    const visit = (node: ts.Node) => {
      // t("key", ...) calls
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "t" && node.arguments.length > 0) {
        const arg = node.arguments[0];
        if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) {
          used.add(arg.text);
          if (!known.has(arg.text)) report(arg, `unknown key "${arg.text}"`);
        } else if (ts.isTemplateExpression(arg)) {
          // t(`value.edu.${item}.title`): mark every key matching the pattern as used.
          const pattern = new RegExp(
            `^${[arg.head.text, ...arg.templateSpans.map((s) => s.literal.text)].map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^.]+")}$`,
          );
          const matches = [...known].filter((k) => pattern.test(k));
          if (matches.length === 0) report(arg, `no keys match t(\`${arg.getText().slice(1, -1)}\`)`);
          matches.forEach((k) => used.add(k));
        }
      }
      // Keys referenced as plain strings elsewhere (e.g. config arrays, Record<_, MessageKey>).
      if (ts.isStringLiteral(node) && known.has(node.text)) used.add(node.text);

      // Literal text inside JSX elements.
      if (ts.isJsxText(node) && HAS_LETTERS.test(node.text)) {
        report(node, `literal JSX text "${node.text.trim().slice(0, 60)}"`);
      }
      // Literal text in user-visible attributes.
      if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer)) {
        const name = node.name.getText();
        if (TEXT_ATTRIBUTES.has(name) && HAS_LETTERS.test(node.initializer.text)) {
          report(node, `literal ${name}="${node.initializer.text.slice(0, 60)}"`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }

  const unused = [...known].filter((k) => !used.has(k));
  return { problems, unused };
}

async function main() {
  const courses = await listCourses();
  const output = serializeExport(buildEnglishExport(courses));

  if (!checkOnly) {
    await fs.mkdir(path.dirname(outFile), { recursive: true });
    await fs.writeFile(outFile, output, "utf8");
    const count = Object.keys(JSON.parse(output)).length;
    console.log(`Wrote ${count} English strings (${Object.keys(en).length} UI + ${count - Object.keys(en).length} program content) to ${path.relative(ROOT, outFile)}`);
  }

  const { problems, unused } = await audit();
  for (const p of problems) console.error(`✗ ${p.file}:${p.line} ${p.message}`);
  if (unused.length) console.warn(`⚠ ${unused.length} keys in en.ts are not referenced in code:\n  ${unused.join("\n  ")}`);

  let stale = false;
  if (checkOnly) {
    const existing = await fs.readFile(outFile, "utf8").catch(() => "");
    stale = existing !== output;
    if (stale) console.error(`✗ ${path.relative(ROOT, outFile)} is out of date. Run "npm run i18n:export".`);
  }

  if (problems.length || stale) process.exit(1);
  if (checkOnly) console.log("✓ i18n check passed: all UI text goes through t() and en.json is current.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
