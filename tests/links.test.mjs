// Every relative link and file reference in the static pages leads somewhere, and every #target exists on the page it points to.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const course = JSON.parse(readFileSync(join(root, "data/course.json"), "utf8"));
const built = (list) => list.filter((x) => x.status === "built");
const pages = ["index.html", "404.html", ...built(course.modules).flatMap((m) => [m.path, ...built(m.concepts).map((c) => c.path)]).map((p) => `${p}index.html`)];

/** The links in `html` that lead nowhere. `file` is the page's own path. */
function broken(file, html) {
  return [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]).filter((link) => {
    if (/^(?:[a-z]+:|\/\/)/i.test(link)) return false;
    const [path, id] = link.split("#");
    let target = path ? join(dirname(file), decodeURI(path.split("?")[0])) : file;
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, "index.html");
    if (!existsSync(target)) return true;
    return Boolean(id) && !(target === file ? html : readFileSync(target, "utf8")).includes(` id="${id}"`);
  });
}

test("no page has a link that leads nowhere", () => {
  assert.ok(pages.length > 60);
  for (const p of pages) { const file = join(root, p); assert.deepEqual(broken(file, readFileSync(file, "utf8")), [], p); }
});
test("the link check notices a missing page and a missing #target", () => {
  const file = join(root, "index.html");
  assert.deepEqual(broken(file, '<a id="here" href="#here"></a><a href="#gone"></a><a href="modules/nowhere/"></a><a href="https://example.org/"></a>'), ["#gone", "modules/nowhere/"]);
});
