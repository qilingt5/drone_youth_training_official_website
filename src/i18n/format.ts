/**
 * Minimal printf-style formatter used for every UI string.
 *
 *   format("Hello, %s!", "Ana")              -> "Hello, Ana!"
 *   format("%d students enrolled", 24)        -> "24 students enrolled"
 *   format("%2$s before %1$s", "B", "A")      -> "A before B"   (positional, for translators)
 *   format("100%% safe")                      -> "100% safe"
 *
 * Supported tokens: %s (string), %d (integer), %% (literal percent sign),
 * and positional forms %1$s / %1$d so translations can reorder arguments.
 * Missing arguments render as an empty string rather than throwing, so a bad
 * translation can never crash a page.
 */

export type FormatArg = string | number;

const TOKEN = /%(?:(\d+)\$)?([sd%])/g;

export function format(template: string, ...args: FormatArg[]): string {
  let sequential = 0;
  return template.replace(TOKEN, (_match, position: string | undefined, type: string) => {
    if (type === "%") return "%";
    const index = position ? Number(position) - 1 : sequential++;
    const value = args[index];
    if (value === undefined || value === null) return "";
    if (type === "d") {
      const n = typeof value === "number" ? value : Number.parseInt(String(value), 10);
      return Number.isFinite(n) ? String(Math.trunc(n)) : "";
    }
    return String(value);
  });
}

/**
 * Describes the arguments a template consumes, e.g. "Hi %s, %d new" ->
 * ["1:s", "2:d"]. Used to check that a translation consumes the same
 * arguments as its English source (order may differ via %1$s syntax).
 */
export function placeholderSignature(template: string): string[] {
  const used = new Set<string>();
  let sequential = 0;
  for (const match of template.matchAll(TOKEN)) {
    const [, position, type] = match;
    if (type === "%") continue;
    const index = position ? Number(position) : ++sequential;
    used.add(`${index}:${type}`);
  }
  return [...used].sort();
}

export function placeholdersMatch(source: string, translation: string): boolean {
  const a = placeholderSignature(source);
  const b = placeholderSignature(translation);
  return a.length === b.length && a.every((token, i) => token === b[i]);
}
