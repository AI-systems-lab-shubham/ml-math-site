// The shared page parts (tools/page-chrome.mjs): what is written, what --check catches, and the --new skeletons.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { headerHtml, headerInner } from "../assets/js/header-html.mjs";
import {
  STAGES, startOf, endOf, writeChrome, stripMarkers, checkChrome, checkPosition, checkSyllabus, checkPlannedLinks,
  checkFinished, checkPage, checkLabelKeys, checkHomeLabels, checkScriptLabels, pagesOf, newPage, breadcrumbHtml, outlineHtml,
} from "../tools/page-chrome.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null);
const exists = (p) => existsSync(join(root, p));
const course = JSON.parse(read("data/course.json"));
const pages = pagesOf(course, exists);
const fileOf = (p) => `${p.path}index.html`;
const pageFor = (id) => pages.find((p) => (p.concept ?? p.module)?.id === id);
const written = (p, c = course) => writeChrome(read(fileOf(p)), c, p);
const change = (html, from, to) => { const out = html.replace(from, to); assert.notEqual(out, html, `the edit "${from}" changed nothing`); return out; };
const home = pages[0], overview = pageFor("m03"), card = pageFor("m03-trace");

test("writing changes nothing but the markers, and writing again changes nothing", () => {
  for (const p of pages) {
    const html = written(p);
    assert.equal(stripMarkers(html), stripMarkers(read(fileOf(p))), fileOf(p));
    assert.equal(writeChrome(html, course, p), html, fileOf(p));
    assert.deepEqual(checkPage(html, course, p, exists), [], fileOf(p));
  }
});
test("the pages in the repo are up to date", () => {
  for (const p of pages) assert.deepEqual(checkPage(read(fileOf(p)), course, p, exists), [], fileOf(p));
});
test("the header has one source: the script's fallback is the same markup the pages ship", () => {
  assert.ok(headerHtml({ root: "../", terms: true }).includes(headerInner({ root: "../", terms: true })));
  assert.match(read("assets/js/shell.mjs"), /header\.innerHTML = headerInner\(/);
  for (const f of ["assets/js/shell.mjs", "tools/split-modules.mjs", "tools/page-chrome.mjs"]) assert.doesNotMatch(read(f), /outline-toggle-text/, `${f} has its own copy`);
  assert.match(headerHtml({ terms: true }), /data-highlight-toggle/);
  assert.doesNotMatch(headerHtml({}), /data-highlight-toggle/);
});
test("404.html shares none of the parts, so leaving it out is right", () => {
  assert.doesNotMatch(read("404.html"), /site-header|site-nav|breadcrumb|chrome-/);
});

const edits = {
  "a word changed in the outline": (h) => change(h, "0 · Foundations", "0 · Basics"),
  "an outline link changed": (h) => change(h, 'href="../../00-foundations/"', 'href="../../01-linear-algebra/"'),
  "the breadcrumb title changed": (h) => change(h, 'aria-current="page">Trace</span>', 'aria-current="page">Traces</span>'),
  "the header changed": (h) => change(h, "ML Math</a>", "Maths</a>"),
  "text typed inside a block": (h) => change(h, endOf("outline"), `<p>x</p>\n${endOf("outline")}`),
  "an end marker deleted": (h) => change(h, `${endOf("header")}\n`, ""),
  "a marker reworded": (h) => change(h, "chrome-outline:start (generated", "chrome-outline:start (made"),
  "all markers deleted": stripMarkers,
  "a second outline": (h) => change(h, "</main>", `${outlineHtml(course, card)}\n</main>`),
  "a second breadcrumb": (h) => change(h, "</main>", `${breadcrumbHtml(course, card)}\n</main>`),
};
for (const [name, edit] of Object.entries(edits)) {
  test(`mutation caught by --check: ${name}`, () => assert.notDeepEqual(checkChrome(edit(written(card)), course, card), []));
}
test("--write repairs an edited block and drops text typed inside it", () => {
  for (const name of ["a word changed in the outline", "the header changed", "text typed inside a block", "an end marker deleted", "a marker reworded", "all markers deleted"]) {
    assert.equal(writeChrome(edits[name](written(card)), course, card), written(card), name);
  }
});
test("a page without one of the parts is refused by --write", () => {
  assert.throws(() => writeChrome("<main></main>", course, card), /no header/);
});
test("course.json changed and the pages not rewritten: every page is reported", () => {
  const next = structuredClone(course);
  next.modules.at(-1).title = "Renamed";
  for (const p of pages) assert.notDeepEqual(checkChrome(written(p), next, p), [], fileOf(p));
});

test("Concept N of M is checked against course.json and never rewritten", () => {
  const wrong = change(written(card), "Concept 2 of 6", "Concept 3 of 6");
  assert.match(checkPosition(wrong, card)[0], /Concept 3 of 6.*Concept 2 of 6/);
  assert.equal(writeChrome(wrong, course, card), wrong);
  // Built and planned concepts count, so marking a card built changes no other card's line.
  for (const c of [planned, built]) {
    const { html } = skeleton(c, ID, "calculus.mjs");
    assert.match(html, /Concept 1 of 2 in this module/);
    assert.match(skeleton(c, "m99-chain", "calculus.mjs").html, /Concept 2 of 2 in this module/);
    assert.deepEqual(checkPosition(html, pageIn(c)), []);
    assert.equal(checkPosition(change(html, "Concept 1 of 2", "Concept 1 of 1"), pageIn(c)).length, 1);
  }
  const next = structuredClone(course);
  next.modules[3].concepts.pop();
  assert.equal(checkPosition(written(card), { ...card, module: next.modules[3], concept: next.modules[3].concepts[1] }).length, 1);
});

const row3 = '      <li><a class="module-item" href="modules/03-matrix-decompositions/"><span class="num">Module 3</span><strong>Matrix decompositions</strong></a></li>\n';
test("home syllabus: a missing module, a wrong status, a stale title and a wrong order are caught, and --write leaves the list alone", () => {
  const html = written(home);
  assert.deepEqual(checkSyllabus(html, course), []);
  const without = change(html, row3, "");
  assert.match(checkSyllabus(without, course)[0], /missing m03/);
  assert.equal(writeChrome(without, course, home), without);
  assert.match(checkSyllabus(change(html, row3, '<li><span class="soon">Module 3 <strong>Matrix decompositions</strong></span></li>'), course)[0], /wrong status.*m03/);
  assert.match(checkSyllabus(change(html, row3, `${row3}<li><a class="module-item" href="modules/99-made-up/"><strong>Made-up calculus</strong></a></li>`), planned)[0], /m99, which is still planned/);
  assert.match(checkSyllabus(change(html, row3, row3.replace("Matrix decompositions", "Matrices")), course)[0], /m03/);
  assert.match(checkSyllabus(change(change(html, row3, ""), '<ol class="syllabus" data-syllabus>\n', `<ol class="syllabus" data-syllabus>\n${row3}`), course)[0], /out of order/);
  assert.match(checkSyllabus(html, built)[0], /missing m99/);
});

test("planned labels: Modules 8 and 9 are for later, Module 10 is coming soon, and every page's outline says so", () => {
  const label = (id) => course.plannedLabels[course.modules.find((m) => m.id === id).plannedLabel];
  assert.deepEqual(["m08", "m09", "m10"].map(label), ["Going deeper (later)", "Going deeper (later)", "Coming soon"]);
  for (const p of pages) {
    const got = [...read(fileOf(p)).matchAll(/<span class="soon"><span>(\d+) · [^<]*<\/span> <span class="outline-soon">([^<]*)<\/span><\/span>/g)].map((x) => [x[1], x[2]]);
    assert.deepEqual(got, [["8", "Going deeper (later)"], ["9", "Going deeper (later)"], ["10", "Coming soon"]], fileOf(p));
  }
});
test("planned labels: a different label on a home card, in an outline, in a script or in course.json is caught", () => {
  const html = written(home), later = course.plannedLabels.later;
  assert.deepEqual(checkHomeLabels(html, course), []); assert.deepEqual(checkLabelKeys(course), []);
  assert.match(checkPage(change(html, `module-card-meta">${later}`, 'module-card-meta">Coming soon'), course, home, exists).join(), /card of m08 says "Coming soon"/);
  assert.match(checkChrome(change(html, `outline-soon">${later}`, 'outline-soon">Coming soon'), course, home)[0], /do not match data\/course\.json/);
  const renamed = structuredClone(course); renamed.plannedLabels.later = "Later";
  assert.equal(checkHomeLabels(html, renamed).length, 2); assert.equal(checkChrome(html, renamed, home).length, 1);
  assert.match(checkScriptLabels("x.mjs", "a `Coming soon` b", course)[0], /use plannedLabel/); assert.deepEqual(checkScriptLabels("x.mjs", "a b", course), []);
  const bad = structuredClone(course); bad.modules.find((m) => m.id === "m10").plannedLabel = "never"; assert.match(checkLabelKeys(bad)[0], /m10/);
  const none = structuredClone(course); delete none.plannedLabels; assert.ok(checkLabelKeys(none).length > 0);
});

// ---------------------------------------------------------------------------
// A made-up module at the end of the course, planned and built (so these tests do not depend on what the real one holds).
// ---------------------------------------------------------------------------
const ID = "m99-derivative";
const N = course.modules.length;   // its number
function withModule({ module: ms, concept: cs }) {
  const next = structuredClone(course), m = { id: "m99", plannedLabel: "soon", title: "Made-up calculus", path: "modules/99-made-up/", summary: "Slopes & more.", prerequisites: [] };
  next.modules.push(m);
  Object.assign(m, { status: ms, outcomes: ["Read a derivative as a slope"], minutes: cs === "built" ? 10 : 0 });
  m.concepts = [
    { id: ID, title: "Derivative & slope", anchor: "concept-derivative", path: `${m.path}derivative/`, size: "full", minutes: 10, status: cs, voice: "A", objectives: ["Say what a slope is", "Compute one"], takeaways: ["a", "b", "c"] },
    { id: "m99-chain", title: "Chain rule", anchor: "concept-chain", path: `${m.path}chain/`, size: "full", minutes: 10, status: "planned", voice: "A", objectives: ["x", "y"], takeaways: ["a", "b", "c"] },
  ];
  return next;
}
const planned = withModule({ module: "planned", concept: "planned" });
const built = withModule({ module: "built", concept: "built" });
const skeleton = (c, id, script = null) => newPage(c, id, { read, script });
const pageIn = (c, i = 0) => ({ path: c.modules[N].concepts[i].path, module: c.modules[N], concept: c.modules[N].concepts[i] });
const fill = (html) => {
  let out = html.replace(/<!-- todo: [\s\S]*? -->/g, "").replace('content="">', 'content="A slope at a point.">').replace('<p class="muted"></p>', '<p class="muted">A slope at a point.</p>');
  for (const [stage] of STAGES) out = out.replace(new RegExp(`(<section data-stage="${stage}">\\s*<h2[\\s\\S]*?</h2>)`), "$1<p>Text.</p>");
  return out;
};

test("planned: every page names the module as plain text, and nothing links to it", () => {
  for (const p of pagesOf(planned, exists)) {
    const html = written(p, planned);
    assert.match(html, new RegExp(`<li><span class="soon"><span>${N} · Made-up calculus</span> <span class="outline-soon">${course.plannedLabels.soon}</span></span></li>`), fileOf(p));
    assert.deepEqual(checkPlannedLinks(html, planned, p), [], fileOf(p));
    assert.doesNotMatch(html, /href="[^"]*99-made-up/, fileOf(p));
  }
  const html = skeleton(planned, ID, "calculus.mjs").html;
  assert.match(html, new RegExp(`<li><span>Module ${N}: Made-up calculus</span></li>`));
  assert.deepEqual(checkPlannedLinks(html, planned, pageIn(planned)), []);
});
test("a link to a planned module or a planned concept is caught, however it is written", () => {
  for (const href of ["../../99-made-up/", "../../99-made-up/index.html", "../../99-made-up", "../../99-made-up/derivative/#x"]) {
    const html = change(written(card), "</article>", `<a class="x" href="${href}">x</a></article>`);
    assert.match(checkPlannedLinks(html, planned, card)[0] ?? "", /m99, which is still planned/, href);
  }
  const html = change(written(card), "</article>", '<a href="../../99-made-up/chain/">x</a></article>');
  assert.match(checkPlannedLinks(html, built, card)[0], /m99-chain, which is still planned/);
});
test("built: every outline links to the module, its own pages list only the built concept, and its breadcrumb links up", () => {
  for (const p of pagesOf(built, exists).filter((x) => exists(fileOf(x)))) {
    const up = p.concept ? "../../" : p.module ? "../" : "modules/";
    assert.ok(written(p, built).includes(`<li><a href="${up}99-made-up/">${N} · Made-up calculus</a></li>`), fileOf(p));
  }
  const page = pageIn(built), html = writeChrome(skeleton(planned, ID, "calculus.mjs").html, built, page);
  assert.match(html, new RegExp(`<li><a href="\\.\\./">Module ${N}: Made-up calculus</a></li>`));
  assert.match(html, /<li><a href="\.\/" aria-current="page">Derivative &amp; slope<\/a><\/li>\n {6}<\/ul>/);
  assert.doesNotMatch(html, /Chain rule/);
});

test("--new concept: the head and shared parts are the same as a finished page's, with seven empty stages and four slots", () => {
  const real = written(card);
  const { html } = newPage(course, "m03-trace", { read: (p) => (p === fileOf(card) ? null : read(p)) });
  const upTo = (h, s) => h.slice(0, h.indexOf(s)).replace(/name="description" content="[^"]*"/, "");
  assert.equal(upTo(html, '<p class="muted">'), upTo(real, '<p class="muted">'));
  assert.deepEqual([...html.matchAll(/<section data-stage="([^"]+)"/g)].map((m) => m[1]), STAGES.map(([id]) => id));
  assert.deepEqual([...html.matchAll(/data-checks="(\w+)"/g)].map((m) => m[1]).sort(), ["explain", "predict", "reveal", "spot"]);
  assert.match(html, /lesson-top:start/);
});
test("--new: refuses an existing page, an unknown id, a missing script and an incomplete entry", () => {
  assert.throws(() => skeleton(course, "m03-trace"), /already exists/);
  assert.throws(() => skeleton(course, "m03"), /already exists/);
  assert.throws(() => skeleton(course, "m98-x"), /not in data\/course\.json/);
  assert.throws(() => skeleton(planned, ID), /--script/);
  assert.throws(() => skeleton(planned, ID, "../x.mjs"), /--script/);
  const bare = structuredClone(planned);
  bare.modules[N].outcomes = [];
  assert.throws(() => skeleton(bare, "m99"), /no outcomes/);
  delete bare.modules[N].concepts[0].minutes;
  assert.throws(() => skeleton(bare, ID, "calculus.mjs"), /no minutes/);
});
test("a skeleton fails until every stage is written, planned or built", () => {
  for (const c of [planned, built]) {
    const page = pageIn(c), html = writeChrome(skeleton(planned, ID, "calculus.mjs").html, c, page);
    const found = checkPage(html, c, page, () => true).join("\n");
    for (const [stage] of STAGES) assert.match(found, new RegExp(`stage ${stage} is empty`));
    assert.match(found, /description in <head> is empty/);
    assert.match(found, /summary under the title is empty/);
    assert.deepEqual(checkPage(fill(html), c, page, () => true), []);
    // One stage emptied, one removed, or a script that is not there: still unfinished.
    assert.match(checkFinished(change(fill(html), /(data-stage="picture">\s*<h2[\s\S]*?<\/h2>)<p>Text\.<\/p>/, "$1<!-- soon -->"), c, page)[0], /stage picture is empty/);
    assert.match(checkFinished(change(fill(html), /<section data-stage="why-when">[\s\S]*?<\/section>/, ""), c, page)[0], /stage why-when is missing/);
    assert.match(checkFinished(fill(html), c, page, () => false)[0], /calculus\.mjs does not exist/);
  }
});
test("--new module: an overview from the title, summary and outcomes; unfinished is allowed while planned and fails once built", () => {
  const { html } = skeleton(planned, "m99");
  assert.match(html, /<h1>Made-up calculus<\/h1>/);
  assert.match(html, /<p class="lede">Slopes &amp; more\.<\/p>/);
  assert.match(html, /<li>Read a derivative as a slope<\/li>/);
  assert.doesNotMatch(html, /derivative\/|Chain rule/, "planned concepts are not listed");
  const page = { path: planned.modules[N].path, module: planned.modules[N] };
  assert.deepEqual(checkPage(html, planned, page, () => true), []);
  const bpage = { ...page, module: built.modules[N] };
  const found = checkPage(writeChrome(html, built, bpage), built, bpage, () => true).join("\n");
  assert.match(found, /lede is the summary/);
  assert.match(found, /should read "About 10 min · 1 concept"/);
  assert.match(found, /Start should go to derivative\//);
  assert.match(found, /missing rows:\s+<li><a href="derivative\/"/);
  // Written once the concept is built, only the lede is left to do.
  const later = skeleton(built, "m99").html;
  assert.deepEqual(checkPage(later, built, bpage, () => true).map((p) => /lede is the summary/.test(p)), [true]);
  assert.deepEqual(checkPage(later.replace(/ *<!-- todo: .*\n/, ""), built, bpage, () => true), []);
});
test("a finished overview that falls behind course.json is caught", () => {
  const html = written(overview);
  assert.match(checkFinished(change(html, / *<li><a href="trace\/" data-cid[^\n]*\n/, ""), course, overview)[0], /missing rows/);
  assert.match(checkFinished(change(html, "Read the determinant", "Use the determinant"), course, overview)[0], /outcomes/);
  assert.match(checkFinished(change(html, "About 73 min", "About 70 min"), course, overview)[0], /About 73 min/);
});
