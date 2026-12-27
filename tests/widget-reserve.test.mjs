import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HEADER, bands, buildReserve, hostNames, parseReserve, reserveLines, withPlaceholder } from "../tools/lib/widget-reserve.mjs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const course = JSON.parse(read("data/course.json"));
const PAGES = course.modules.flatMap((m) => m.concepts.filter((c) => m.status === "built" && c.status === "built"))
  .map((c) => ({ page: c.path, names: hostNames(read(`${c.path}index.html`)) }));
const css = read("assets/css/widget-reserve.css");

test("bands: one entry where the height changes, narrowest first", () => {
  assert.deepEqual(bands([[500, 90], [300, 120], [400, 120], [600, 90]]), [[300, 120], [500, 90]]);
});

test("bands refuses an empty or impossible measurement", () => {
  assert.throws(() => bands([]), /no samples/);
  for (const bad of [[300, 0], [0, 120], [300, NaN], [300, -4]]) assert.throws(() => bands([bad]), /impossible measurement/);
});

test("keeping every widget reproduces the committed file exactly", () => {
  assert.equal(buildReserve({ pages: PAGES, measured: new Map(), existingCss: css }), css);
});

test("updating one page changes that page's rules and no others", () => {
  const name = PAGES[3].names[0];
  const out = buildReserve({ pages: PAGES, measured: new Map([[name, reserveLines(name, [[300, 777], [400, 666]])]]), existingCss: css });
  const before = parseReserve(css), after = parseReserve(out);
  assert.deepEqual([...after.keys()], [...before.keys()]);
  for (const [n, lines] of before) if (n !== name) assert.deepEqual(after.get(n), lines);
  assert.equal(after.get(name).length, 2);
  assert.match(after.get(name)[0], /777px/);
});

test("a new widget goes in course order; a widget no page holds any more is dropped", () => {
  const rule = (n) => reserveLines(n, [[300, 100]]);
  const existingCss = [HEADER, ...rule("a"), ...rule("gone"), ...rule("c"), ""].join("\n");
  const pages = [{ page: "p1/", names: ["a"] }, { page: "p2/", names: ["b"] }, { page: "p3/", names: ["c"] }];
  assert.deepEqual([...parseReserve(buildReserve({ pages, measured: new Map([["b", rule("b")]]), existingCss })).keys()], ["a", "b", "c"]);
});

test("an incomplete result is an error that names the page", () => {
  const rule = (n) => reserveLines(n, [[300, 100]]);
  const existingCss = [HEADER, ...rule("a"), ""].join("\n");
  const pages = [{ page: "p1/", names: ["a"] }, { page: "p2/", names: ["b"] }];
  assert.throws(() => buildReserve({ pages, measured: new Map([["a", rule("a")]]), existingCss }), /^Error: p2\/: b has no reserved height/);
  assert.throws(() => buildReserve({ pages: [...pages, { page: "p3/", names: ["a"] }], measured: new Map([["b", rule("b")]]), existingCss }), /p3\/: duplicate widget name a, also on p1\//);
  assert.throws(() => buildReserve({ pages: pages.slice(0, 1), measured: new Map([["b", rule("b")]]), existingCss }), /no page holds it/);
  assert.throws(() => parseReserve(".hand-edited { color: red; }"), /did not write/);
});

test("withPlaceholder fills an empty host, is stable on a filled one, and refuses an unclosed one", () => {
  const once = withPlaceholder('<p>x</p><div data-widget="w"></div><p>y</p>', "w", "A & B", "<c>");
  assert.match(once, /^<p>x<\/p><div data-widget="w">[\s\S]*A &amp; B[\s\S]*&lt;c&gt;[\s\S]*<!-- \/widget --><p>y<\/p>$/);
  assert.equal(withPlaceholder(once, "w", "A & B", "<c>"), once);
  assert.throws(() => withPlaceholder('<div data-widget="w"><p>', "w", "t", "d"), /has no/);
  assert.throws(() => withPlaceholder("<p></p>", "w", "t", "d"), /no host/);
});
