import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { readOld, hasOld } from "../tools/split-modules.mjs";
import { comparePreservation } from "../tools/lib/preservation.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const course = JSON.parse(read("data/course.json"));
const homeHtml = read("index.html");
const hintJs = read("assets/js/first-hint.js");

function inputs(m) {
  const oldHtml = readOld(`${m.path}index.html`);
  return {
    oldHtml,
    // Only the concepts that were split out of the old page; later concepts were written by hand.
    conceptHtmls: m.concepts.filter((c) => c.status === "built" && oldHtml.includes(`id="${c.anchor}"`)).map((c) => read(`${c.path}index.html`)),
    overviewHtml: read(`${m.path}index.html`),
    homeHtml, hintJs,
  };
}
// Only modules that were split out of the old long pages have a source revision to compare with;
// later modules (Module 2 on) are written one page at a time and have nothing to preserve.
const existedInSource = (m) => hasOld(`${m.path}index.html`);
const built = course.modules.filter((m) => m.status === "built" && existedInSource(m));

for (const m of built) {
  test(`${m.id}: concept pages preserve the old module page's text`, () => {
    const problems = comparePreservation(inputs(m));
    assert.deepEqual(problems, [], problems.join("\n"));
  });
}

// The fixtures are the only record of the old pages: their hashes must match, and a tampered copy must be refused.
test("old-page fixtures match their recorded SHA-256", () => {
  const manifest = JSON.parse(read("tests/fixtures/old-pages/manifest.json"));
  assert.ok(Object.keys(manifest.files).length >= 2);
  for (const [name, sha] of Object.entries(manifest.files)) {
    assert.equal(createHash("sha256").update(readFileSync(join(root, "tests/fixtures/old-pages", name))).digest("hex"), sha, `${name} changed`);
  }
});
test("mutation caught: a changed fixture is refused by readOld", () => {
  const dir = join(root, "tests/fixtures/old-pages");
  const f = join(dir, "00-foundations.html");
  const orig = readFileSync(f);
  try {
    writeFileSync(f, Buffer.concat([orig, Buffer.from(" ")]));
    assert.throws(() => readOld("modules/00-foundations/index.html"), /SHA-256/);
  } finally { writeFileSync(f, orig); }
});

// Mutation tests: each change below must be caught. They edit the first split-out card that is still frozen word for
// word (not on the rewritten list), since a rewritten card is exempt and a mutation there would go unnoticed by design.
// Once every split-out card has been rewritten (Module 1 voice rewrite), they run instead on the split tool's own
// output for the first module (buildPages with keepRewritten), compared with no exemptions: a pristine baseline that
// must itself pass, so each mutation is caught for its own reason and not because the pages were already different.
const frozen = (() => {
  const rewritten = new Set(rewrittenList().map((r) => r.concept));
  for (const m of built) {
    const oldHtml = readOld(`${m.path}index.html`);
    const split = m.concepts.filter((c) => c.status === "built" && oldHtml.includes(`id="${c.anchor}"`));
    const k = split.findIndex((c) => !rewritten.has(c.id));
    if (k >= 0) return { m, k, pristine: false };
  }
  return { m: built[0], k: 0, pristine: true };
})();
async function frozenInputs() {
  const i = inputs(frozen.m);
  if (!frozen.pristine) return i;
  const { buildPages } = await import("../tools/split-modules.mjs");
  const { files } = buildPages(course, readOld, { keepRewritten: true });
  const split = frozen.m.concepts.filter((c) => c.status === "built" && i.oldHtml.includes(`id="${c.anchor}"`));
  return { ...i, skipAnchors: new Set(), conceptHtmls: split.map((c) => files.get(`${c.path}index.html`)) };
}
test("the mutation baseline itself passes word for word", async () => {
  assert.deepEqual(comparePreservation(await frozenInputs()), []);
});
const mutants = {
  "a word deleted from a card": (i, k) => { i.conceptHtmls[k] = i.conceptHtmls[k].replace(/(<section data-stage="meaning">[\s\S]*?<p>)(\S+) /, "$1"); },
  "two concept pages swapped": (i) => { i.conceptHtmls.reverse(); },
  "a concept page missing": (i) => { i.conceptHtmls.pop(); },
  "a number changed": (i, k) => { i.conceptHtmls[k] = i.conceptHtmls[k].replace(/<\/article>/, "<p>extra 7</p></article>"); },
  "overview loses the lede": (i) => { i.overviewHtml = i.overviewHtml.replace(/<p class="lede">[\s\S]*?<\/p>/, ""); },
  "overview keeps the how-to text": (i) => { i.overviewHtml = i.overviewHtml.replace("</main>", "<p>Terms with a dotted underline are a tap or hover away from a plain-language and a mathematical definition.</p></main>"); },
  "home page loses the note": (i) => { i.homeHtml = i.homeHtml.replace(/Expand all and Collapse all open or close[^<]*/, ""); },
  "hint loses the sentence": (i) => { i.hintJs = i.hintJs.replace("Terms with a dotted underline are a tap or hover away from a plain-language and a mathematical definition.", ""); },
};
const withCallout = built.find((m) => readOld(`${m.path}index.html`).includes('<div class="callout">'));
for (const [name, mutate] of Object.entries(mutants)) {
  test(`mutation caught: ${name}`, async () => {
    const i = await frozenInputs();
    mutate(i, frozen.k);
    assert.notDeepEqual(comparePreservation(i), [], "the mutation went unnoticed");
  });
}
test("mutation caught: callout dropped from the vectors page", () => {
  const i = inputs(withCallout);
  i.conceptHtmls[0] = i.conceptHtmls[0].replace(/<div class="callout">[\s\S]*?<\/div>/, "");
  assert.notDeepEqual(comparePreservation(i), []);
});
test("mutation caught: callout copied onto a second page", () => {
  const i = inputs(withCallout);
  i.conceptHtmls[1] = i.conceptHtmls[1].replace(/(<article[\s\S]*?<\/header>)/, '$1<div class="callout"><p>x</p></div>');
  assert.notDeepEqual(comparePreservation(i), []);
});

test("the pages on disk are exactly what tools/split-modules.mjs writes", async () => {
  const { buildPages } = await import("../tools/split-modules.mjs");
  const { files } = buildPages(course);
  for (const [path, content] of files) assert.equal(read(path), content, `${path} differs from the split output`);
});

// Cards whose voice was deliberately rewritten (tools/lib/rewritten.mjs): exempt from the word-for-word and split-output checks,
// but pinned by a recorded hash so a later silent edit fails, and never regenerated by the split tool.
import { rewrittenList, articleHash } from "../tools/lib/rewritten.mjs";
const conceptPage = (id) => read(course.modules.flatMap((m) => m.concepts).find((c) => c.id === id).path + "index.html");
for (const r of rewrittenList()) {
  test(`rewritten card ${r.concept}: has a date, a note and a hash, and the page matches the hash`, () => {
    assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(r.note && r.note.length > 10, "a note is required");
    assert.equal(articleHash(conceptPage(r.concept)), r.sha256, `${r.concept} changed since it was recorded; re-run tools/lib/rewritten.mjs --hash ${r.concept} deliberately`);
  });
  test(`rewritten card ${r.concept}: the split tool does not write it`, async () => {
    const { buildPages } = await import("../tools/split-modules.mjs");
    const c = course.modules.flatMap((m) => m.concepts).find((x) => x.id === r.concept);
    assert.ok(!buildPages(course).files.has(`${c.path}index.html`));
  });
  test(`rewritten card ${r.concept}: mutation caught, an edited page no longer matches its hash`, () => {
    assert.notEqual(articleHash(conceptPage(r.concept).replace("<h1>", "<h1>x ")), r.sha256);
  });
}
test("a card that is not on the rewritten list is still compared word for word", async () => {
  const i = await frozenInputs();
  i.conceptHtmls[frozen.k] = i.conceptHtmls[frozen.k].replace(/<\/article>/, "<p>extra</p></article>");
  assert.notDeepEqual(comparePreservation(i), []);
});
