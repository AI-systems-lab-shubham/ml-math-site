import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { foreignTitles } from "../tools/lib/foreign-titles.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const course = JSON.parse(read("data/course.json")), m10 = course.modules.find((m) => m.id === "m10");
const own = m10.concepts.filter((c) => c.status === "built").map((c) => c.title), others = course.modules.filter((m) => m !== m10).flatMap((m) => m.concepts.map((c) => c.title));
const html = read(`${m10.path}index.html`), main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
const mentioned = (page) => foreignTitles(page.replace(/<[^>]+>/g, ""), own, others);

test("the Module 10 overview mentions no lesson of another module, although one of its own titles contains one", () => {
  assert.ok(own.includes("Backpropagation through a small network") && others.includes("Backpropagation"));
  assert.deepEqual(mentioned(main), []);
});
test("a Module 4 title on its own in the Module 10 overview is found, as a paragraph, in the list and in a sentence", () => {
  for (const planted of ["<p>Backpropagation</p></main>", '<li><a href="x/"><span class="ov-title">Backpropagation</span></a></li></main>', "<p>Remember Backpropagation from Module 4.</p></main>"]) assert.deepEqual(mentioned(`${main}${planted}`), ["Backpropagation"], planted);
});
test("own titles go longest first, and taking one out can't make a new title", () => {
  assert.deepEqual(foreignTitles("Attention in full", ["Attention", "Attention in full"], ["in full"]), []);
  assert.deepEqual(foreignTitles("Gra" + "Own" + "dients", ["Own"], ["Gradients"]), []);
});
