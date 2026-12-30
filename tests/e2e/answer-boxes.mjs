// E2E: small behaviours of the answer boxes, on a hand-written card and on one drawn from data/checks.
// Run: node tests/e2e/answer-boxes.mjs   (Playwright needed; prints SKIPPED and exits 1 otherwise)
import { requirePlaywright, serveStatic } from "../../tools/lib/playwright.mjs";

const pw = await requirePlaywright("answer boxes e2e");
const { base, close } = await serveStatic();
const browser = await pw.chromium.launch();
let failures = 0, checks = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };
const CARDS = ["modules/01-linear-algebra/vectors/", "modules/06-optimisation/learning-rate/"];
const open = async (path, options = {}) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options })).newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  return page;
};

// 1. Explain it back says that its text is not kept. The note's space is there before the note is, at every width.
for (const path of CARDS) {
  const page = await open(path);
  const box = page.locator(".explain-back").first(), area = box.locator("textarea"), note = box.locator(".explain-note");
  check(/isn’t saved/.test(await note.innerText()) && /leave the page/.test(await note.innerText()), `${path}: the note says the text is not saved and is lost on leaving`);
  check(await area.getAttribute("aria-describedby") === await note.getAttribute("id"), `${path}: the note describes the box`);
  for (const width of [320, 375, 390, 599, 600, 768, 900, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const [before, after, clipped] = await box.evaluate((el) => {
      const n = el.querySelector(".explain-note"), after = el.getBoundingClientRect().height, clipped = n.scrollHeight > n.clientHeight + 1, next = n.nextSibling;
      n.remove(); el.classList.remove("is-ready");
      const before = el.getBoundingClientRect().height;
      el.insertBefore(n, next); el.classList.add("is-ready");
      return [before, after, clipped];
    });
    check(Math.abs(before - after) < 0.5, `${path} @${width}: the box keeps its height when the note arrives (${before} then ${after})`);
    check(!clipped, `${path} @${width}: the note fits its space`);
  }
  await area.fill("a secret thought");
  let asked = false;
  page.on("dialog", (d) => { asked = true; d.accept(); });
  check(!(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))).includes("secret"), `${path}: the text is not stored`);
  await page.goto(base, { waitUntil: "networkidle" });
  check(!asked, `${path}: leaving shows no warning`);
  await page.context().close();
}

await browser.close(); close();
console.log(`answer boxes e2e: ${checks - failures}/${checks} passed`);
process.exit(failures ? 1 : 0);
