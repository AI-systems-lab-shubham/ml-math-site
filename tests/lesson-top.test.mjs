// The generated lesson top (tools/lesson-top.mjs): --check catches any edit to it, and leaving it out of the card hash and
// the word-for-word comparison does not hide an edit to the lesson itself.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { chain } from "../assets/js/course.mjs";
import { START, END, renderTop, stripTop, insertTop, checkTop } from "../tools/lesson-top.mjs";
import { rewrittenList, articleHash } from "../tools/lib/rewritten.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const course = JSON.parse(readFileSync(join(root, "data/course.json"), "utf8"));
const cards = chain(course);
const page = (c) => readFileSync(join(root, c.path, "index.html"), "utf8");
const change = (html, from, to) => { const out = html.replace(from, to); assert.notEqual(out, html, `the edit "${from}" changed nothing`); return out; };

test("every concept page holds the block course.json gives, and writing it again changes nothing", () => {
  for (const c of cards) {
    assert.deepEqual(checkTop(page(c), course, c), []);
    assert.equal(insertTop(page(c), course, c), page(c), c.id);
    assert.equal(insertTop(stripTop(page(c)), course, c), page(c), `${c.id}: a page without the block gets the same block`);
  }
});

const dot = cards.find((c) => c.id === "m02-dot-product");
test("the block has the time, relative links to the earlier cards, and glossary terms", () => {
  const top = renderTop(course, dot);
  assert.match(top, new RegExp(`<span>About ${dot.minutes} min</span>`));
  assert.match(top, /Before this: <a href="\.\.\/\.\.\/00-foundations\/trig\/">Sine and cosine<\/a>, /);
  assert.match(top, /<span class="term" data-term="dot-product">dot product<\/span>/);
  assert.doesNotMatch(top, /\[\[|href="\/|https?:/);
  assert.match(renderTop(course, cards[0]), /Needs only high-school maths/);
});

const blockEdits = {
  "a word changed in an objective": (h) => change(h, "Compute a <span", "Calculate a <span"),
  "the time changed": (h) => change(h, `About ${dot.minutes} min`, "About 99 min"),
  "a Before this link changed": (h) => change(h, 'Before this: <a href="../../00-foundations/trig/">', 'Before this: <a href="../../00-foundations/slope/">'),
  "text added inside the markers": (h) => change(h, END, `<p>extra</p>\n      ${END}`),
  "the block deleted": (h) => stripTop(h),
  "the end marker deleted": (h) => change(h, END, ""),
  "a second block": (h) => change(h, "</article>", `${renderTop(course, dot)}\n</article>`),
  "a second objectives box outside the block": (h) => change(h, "</article>", '<div class="outcomes"></div></article>'),
  "the block moved out of the header": (h) => stripTop(h).replace("</header>\n\n    <section", `</header>\n${renderTop(course, dot)}\n    <section`),
};
for (const [name, edit] of Object.entries(blockEdits)) {
  test(`mutation caught by --check: ${name}`, () => assert.notDeepEqual(checkTop(edit(page(dot)), course, dot), []));
}
test("mutation caught by --check: course.json changed and the pages not rewritten", () => {
  const c = { ...dot, minutes: dot.minutes + 1 };
  assert.notDeepEqual(checkTop(page(dot), course, c), []);
});

for (const r of rewrittenList()) {
  const c = cards.find((x) => x.id === r.concept);
  test(`${r.concept}: the hash ignores the generated block and nothing else`, () => {
    const html = page(c);
    assert.equal(articleHash(html), r.sha256);
    assert.equal(articleHash(stripTop(html)), r.sha256, "the block is not part of the hash");
    // An edit to the lesson text fails the hash: in the header just above the block, just below it, and at the end.
    assert.notEqual(articleHash(change(html, START, `<p>extra</p>\n${START}`)), r.sha256);
    assert.notEqual(articleHash(change(html, END, `${END}\n<p>extra</p>`)), r.sha256);
    assert.notEqual(articleHash(change(html, /(<section data-stage="meaning">[\s\S]*?<p>)(\S+) /, "$1")), r.sha256);
    assert.notEqual(articleHash(change(html, "</article>", "<p>extra</p></article>")), r.sha256);
    // Text hidden from the hash inside the markers, or in a second block, still fails --check.
    assert.notDeepEqual(checkTop(change(html, END, `<p>extra</p>${END}`), course, c), []);
  });
}
