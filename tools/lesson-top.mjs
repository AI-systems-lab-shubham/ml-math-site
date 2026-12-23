// The static top of every concept page: the meta line (time and "Before this" links) and the objectives box, written into
// the card's header from data/course.json between two comment markers, so the text is in the first paint, moves nothing
// and reads without JavaScript. Never edit the block by hand: change data/course.json and run --write.
// Usage: node tools/lesson-top.mjs --write | --check
//   --write  brings the block on every built concept page up to date (adds it when missing); --check only reports (in verify --fast).
// The card hash and the word-for-word comparison leave the block out (stripTop); --check is what protects it.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, posix } from "node:path";
import { chain, findConcept, renderInline } from "../assets/js/course.mjs";

export const START = "<!-- lesson-top:start (generated from data/course.json by tools/lesson-top.mjs; do not edit) -->";
export const END = "<!-- lesson-top:end -->";
const INDENT = "      ";
const HEADER_END = "\n    </header>";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const linkTo = (from, to) => `${posix.relative(from, to)}/`;

/** The generated block for one concept, markers included. */
export function renderTop(course, c) {
  const needs = (c.requires ?? []).map((id) => findConcept(course, id)?.concept).filter(Boolean);
  const before = needs.length
    ? `Before this: ${needs.map((n) => `<a href="${linkTo(c.path, n.path)}">${esc(n.title)}</a>`).join(", ")}`
    : "Needs only high-school maths";
  return [
    START,
    '<p class="lesson-meta">',
    `  <span>About ${c.minutes} min</span>`,
    `  <span>${before}</span>`,
    "</p>",
    ...(c.objectives?.length ? [
      '<div class="outcomes">',
      '  <h2 class="box-title">By the end of this card you’ll be able to…</h2>',
      "  <ul>",
      ...c.objectives.map((o) => `    <li>${renderInline(o)}</li>`),
      "  </ul>",
      "</div>",
    ] : []),
    END,
  ].map((l) => INDENT + l).join("\n");
}

/** The page (or article) without its first generated block. Text without a complete block comes back unchanged. */
export function stripTop(html) {
  const a = html.indexOf(START);
  const b = a < 0 ? -1 : html.indexOf(END, a);
  if (b < 0) return html;
  return html.slice(0, a).replace(/\n[ \t]*$/, "") + html.slice(b + END.length);
}

/** The page with an up-to-date block as the last thing in the card's header. */
export function insertTop(html, course, c) {
  const bare = stripTop(html);
  const card = bare.indexOf('<article class="concept-card"');
  const at = card < 0 ? -1 : bare.indexOf(HEADER_END, card);
  if (at < 0) throw new Error(`${c.id}: no card header to write the lesson top into`);
  return `${bare.slice(0, at)}\n${renderTop(course, c)}${bare.slice(at)}`;
}

/** Problems with one page's block (empty list = fine). */
export function checkTop(html, course, c) {
  const count = (s) => html.split(s).length - 1;
  if (count("lesson-top:start") === 0) return [`${c.id}: the lesson top is missing`];
  if (count(START) !== 1 || count(END) !== 1 || count("lesson-top:") !== 2) return [`${c.id}: expected exactly one lesson-top block with untouched markers`];
  if (/class="(?:lesson-meta|outcomes)"/.test(stripTop(html))) return [`${c.id}: a second meta line or objectives box outside the generated block`];
  if (insertTop(html, course, c) !== html) return [`${c.id}: the lesson top does not match data/course.json`];
  return [];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const mode = process.argv[2];
  if (!["--write", "--check"].includes(mode)) { console.error("Usage: node tools/lesson-top.mjs --write | --check"); process.exit(2); }
  const course = JSON.parse(readFileSync(join(root, "data/course.json"), "utf8"));
  const problems = [];
  let written = 0;
  for (const c of chain(course)) {
    const file = join(root, c.path, "index.html");
    let html = readFileSync(file, "utf8");
    if (mode === "--write") {
      const next = insertTop(html, course, c);
      if (next !== html) { writeFileSync(file, next); written++; html = next; }
    }
    problems.push(...checkTop(html, course, c));
  }
  if (problems.length) { console.error(problems.map((p) => `✗ ${p}`).join("\n") + (mode === "--check" ? "\nRun: node tools/lesson-top.mjs --write" : "")); process.exit(1); }
  console.log(`lesson top OK on ${chain(course).length} concept pages${mode === "--write" ? ` (${written} written)` : ""}`);
}
