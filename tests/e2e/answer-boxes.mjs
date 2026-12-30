// E2E: small behaviours of the answer boxes, and the focus ring in forced colours (Windows high contrast), on a hand-written card and on one drawn from data/checks.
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

// 2. Forced colours remove shadows, so every focus stop needs a real outline there: Tab through three kinds of page, menus and widgets included.
for (const path of ["", "modules/06-optimisation/", ...CARDS]) for (const width of [375, 1280]) {
  const page = await open(path, { forcedColors: "active", viewport: { width, height: 900 } });
  await page.evaluate(async () => (await import(new URL("assets/js/widgets.mjs", new URL(document.querySelector('meta[name="site-root"]')?.content ?? "./", document.baseURI)))).mountAllLazy());
  const missing = new Set(), kinds = new Set();
  let stops = 0;
  for (; stops < 400; stops++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body || e.dataset.stop) return null;
      e.dataset.stop = "1";
      // A see-through radio button lies over the pill beside it, which carries the ring.
      const seen = getComputedStyle(e).opacity === "0" ? e.nextElementSibling : e, c = getComputedStyle(seen);
      return { kind: e.type ? `${e.tagName} ${e.type}` : e.tagName, name: (e.getAttribute("aria-label") ?? e.innerText ?? "").slice(0, 30), ok: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) >= 2 };
    });
    if (!stop) break;
    kinds.add(stop.kind);
    if (!stop.ok) missing.add(`${stop.kind} "${stop.name}"`);
  }
  check(stops > 5, `forced colours ${path || "home"} @${width}: Tab reached ${stops} stops`);
  check(missing.size === 0, `forced colours ${path || "home"} @${width}: no outline on ${[...missing].slice(0, 5).join(", ")}`);
  if (path === CARDS[1]) for (const k of ["BUTTON button", "A", "SUMMARY", "TEXTAREA textarea", "INPUT number", "INPUT radio"]) check(kinds.has(k), `forced colours @${width}: ${k} was among the stops (${[...kinds].join(", ")})`);
  await page.context().close();
}

// 3. Enter in a Predict box is Check my answer: one press, one answer, and the first attempt is saved once.
for (const path of CARDS) {
  const page = await open(path), box = page.locator("[data-predict]").first(), input = box.locator("input"), feedback = box.locator(".feedback");
  const saved = () => page.evaluate(() => JSON.stringify(Object.values(localStorage).map((v) => { try { return JSON.parse(v).quiz; } catch { return null; } }).filter(Boolean)[0] ?? {}));
  await box.evaluate((el) => { window.presses = 0; el.querySelector("[data-check]").addEventListener("click", () => window.presses++); });
  const presses = () => page.evaluate(() => window.presses);
  await input.focus(); await page.keyboard.press("Enter");
  check(/Commit to a guess/.test(await feedback.innerText()) && await saved() === "{}", `${path}: Enter in an empty box asks for a guess and saves nothing`);
  await input.fill("987654"); await page.keyboard.press("Enter");
  check(/Not quite/.test(await feedback.innerText()), `${path}: Enter gives the same feedback as the button`);
  check(await presses() === 2, `${path}: one press, one answer (${await presses()} for 2)`);
  await page.waitForFunction(() => Object.values(localStorage).some((v) => v.includes('"quiz"') && v.includes('"correct"')));
  const first = await saved(), entries = Object.values(JSON.parse(first));
  check(entries.length === 1 && entries[0].correct === false, `${path}: one first attempt is saved, a wrong one (${first})`);
  // Holding the key sends more keydown events, marked as repeats.
  await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.up("Enter");
  check(await presses() === 3, `${path}: holding Enter answers once (${await presses()} for 3)`);
  const right = (await feedback.innerText()).match(/the answer is ([−\d.]+?)\.(?:\s|$)/)[1].replace("−", "-");
  await input.fill(right); await page.keyboard.press("Enter");
  check(/Yes/.test(await feedback.innerText()), `${path}: the right answer with Enter says Yes`);
  check(await saved() === first, `${path}: a later answer does not change the first attempt`);
  check(await input.evaluate((e) => e === document.activeElement), `${path}: focus stays in the box`);
  await page.context().close();
}

// 4. Show a model answer with an empty box asks for a sentence first, in a status region that is there (and empty) from the start.
for (const path of CARDS) {
  const page = await open(path), box = page.locator(".explain-back").first(), area = box.locator("textarea"), status = box.getByRole("status"), model = box.locator(".model-answer"), show = box.locator("[data-reveal]");
  check(await status.count() === 1 && await status.innerText() === "", `${path}: one status region, empty at first`);
  for (const text of ["", "   "]) {
    await area.fill(text); await show.click();
    check(/Write something first/.test(await status.innerText()), `${path}: with "${text}" in the box the message asks for something written`);
    check(await model.isHidden(), `${path}: with "${text}" in the box the model answer stays hidden`);
    check(await area.evaluate((e) => e === document.activeElement), `${path}: focus goes to the box`);
  }
  await area.fill("my attempt"); await show.click();
  check(await model.isVisible() && await status.innerText() === "", `${path}: once something is written the model answer shows and the message goes`);
  await page.context().close();
}

await browser.close(); close();
console.log(`answer boxes e2e: ${checks - failures}/${checks} passed`);
process.exit(failures ? 1 : 0);
