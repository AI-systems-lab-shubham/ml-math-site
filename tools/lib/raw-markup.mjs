// Finds text a learner should never see: glossary marks or bold marks that were not rendered, raw LaTeX, and values that leaked out of
// the code. Pure functions, no I/O. Used by tools/check-markup.mjs; covered by tests/raw-markup.test.mjs.

// The course writes matrices as [[1, 2], [3, 4]]: digits, signs, points, commas, spaces and brackets only.
const NUMBER_MATRIX = /\[\[[\d\s.,−-]*(?:\][\s,]*\[[\d\s.,−-]*)*\]\]/g;

// "undefined" is also a word of mathematics. Each sentence that means it is listed here, word for word; any other use fails.
const MEANT = [
  "projecting onto the zero vector is undefined",
  "cosine similarity is undefined for it",
  "cosine similarity is undefined here",
  "is undefined for the zero vector",
  "for the zero vector it is undefined",
  "the angle and the cosine similarity are undefined",
  "why is it undefined for the zero vector",
  "so the projection is undefined",
  "write “0/0: undefined”",
  "cosθ=00\u200b is undefined",   // the rendered formula cos θ = 0/0
  "the cosine similarity is shown as undefined",
];
const MEANT_RE = new RegExp(MEANT.map((s) => s.replaceAll(" ", "\\s+")).join("|"), "gi");

const RULES = [
  { why: "glossary mark not rendered", re: /\[\[|\]\]/g, blank: NUMBER_MATRIX },
  { why: "bold mark not rendered", re: /\*\*/g },
  { why: "LaTeX not rendered", re: /\\[a-zA-Z]+|\\[()[\]{},;:!\\]|\$\$|\$[^$\n]*[\\^_{][^$\n]*\$|[_^]\{/g },
  { why: "undefined", re: /\bundefined\b/g, blank: MEANT_RE },
  { why: "NaN", re: /\bNaN\b/g },
  { why: "an object written as text", re: /\[object \w+\]/g },
];

/** Every leftover in `text`: [{ token, why, around }]. */
export function rawMarkup(text) {
  const out = [], source = String(text);
  for (const { why, re, blank } of RULES) {
    const t = blank ? source.replace(blank, (m) => " ".repeat(m.length)) : source;
    for (const m of t.matchAll(re)) out.push({ token: m[0], why, around: source.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, " ").trim() });
  }
  return out;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] !== "#" ? ENT[e.toLowerCase()] ?? m : String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)));
/** The attributes a learner can see or hear. The browser scan uses the same list. */
export const SPOKEN = ["aria-label", "aria-valuetext", "aria-description", "alt", "title", "placeholder"];

/** What a page says without JavaScript: its text with <noscript>, the page title and description, and the labels read aloud. */
export function staticText(html) {
  const page = html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ");
  const labels = [];
  for (const [tag] of page.matchAll(/<[a-z][^\s/>]*(?:\s+[^\s=>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/gi)) {
    for (const [, name, a, b] of tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      if (SPOKEN.includes(name.toLowerCase()) || (name === "content" && /name="description"/.test(tag))) labels.push(a ?? b);
    }
  }
  // Inline tags join their neighbours ("[[<b>x</b>]]" is one text); block tags separate them.
  const text = page.replace(/<\/?(?:a|abbr|b|code|em|i|small|span|strong|sub|sup|mark)\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi, "").replace(/<(?:"[^"]*"|'[^']*'|[^'">])*>/g, "\n");
  return decode([text, ...labels].join("\n"));
}
