// E2E: the questions drawn from data/checks/<concept-id>.json work in the browser.
//  - Predict: the right number gives a green "Yes", a wrong one gives an amber "Not quite" that states the answer; Hint toggles;
//  - Spot it: after Check my answer the correct choice gives "That's it", any other gives "Not quite" with its own reason
//    (options are found by their text: their order is random; tests/e2e/quiz.mjs covers the order and the saving);
//  - reveal: the reasoning is hidden until the details element is opened;
//  - Explain it back: the model answer stays hidden until something is written, then shows;
//  - from Module 4 on, a Predict answer is not shown anywhere above its question (text, every worked-example step, the widget as it opens);
//  - no console errors, and no slot is left empty or showing the "could not be loaded" message.
// Run: node tests/e2e/checks.mjs [--pages m03-svd,...]   (Playwright needed; prints SKIPPED and exits 1 otherwise)
import { readFileSync, readdirSync } from "node:fs";
import { requirePlaywright, serveStatic, siteRoot } from "../../tools/lib/playwright.mjs";
import { answers } from "../../assets/js/check-answers.mjs";
import { resolveAnswer } from "../../assets/js/checks-core.mjs";

const pw = await requirePlaywright("checks e2e");
const { base, close } = await serveStatic();
const browser = await pw.chromium.launch();
const course = JSON.parse(readFileSync(`${siteRoot}/data/course.json`, "utf8"));
const only = process.argv.includes("--pages") ? process.argv[process.argv.indexOf("--pages") + 1].split(",") : null;
let failures = 0, checks = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };

// Predict answers that may appear above their question, each with the reason. Key: "<concept id> <item id>".
const SHOWN_ABOVE_OK = {};
/** Everything a learner has seen above a question: the card's text, plus every step of the steppers before it. Navigation, the
 *  "Concept N of M" line, the minutes and the stage numbers are left out. Numbers are compared whole, so 4.5 is not found in 14.5. */
async function numbersAbove(page, itemId) {
  const text = await page.evaluate(async (id) => {
    const q = document.querySelector(`[data-predict="${id}"]`), above = (el) => el.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING;
    const out = [];
    for (const s of [...document.querySelectorAll("[data-stepper]")].filter(above)) {
      const [back, next] = s.querySelectorAll(".stepper-nav button");
      for (out.push(s.querySelector(".stepper-body").innerText); !next.disabled;) { next.click(); out.push(s.querySelector(".stepper-body").innerText); }
      while (!back.disabled) back.click();
    }
    const skip = ".eyebrow, .lesson-meta, .stage-number, .katex-mathml, .stepper, script";
    const walk = document.createTreeWalker(document.querySelector("article"), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (above(e) && !e.contains(q) && !e.closest(skip)) out.push(walk.currentNode.data); }
    return out.join("\n");
  }, itemId);
  return (text.replaceAll("−", "-").match(/(?<![\w.])-?\d+(?:\.\d+)?/g) ?? []).map(Number);
}

const files = readdirSync(`${siteRoot}/data/checks`).filter((f) => f.endsWith(".json"));
const unknown = (only ?? []).filter((id) => !files.includes(`${id}.json`));
check(unknown.length === 0, `--pages: no data/checks file for ${unknown.join(", ")}`);
for (const f of files) {
  const id = f.replace(/\.json$/, "");
  if (only && !only.includes(id)) continue;
  const data = JSON.parse(readFileSync(`${siteRoot}/data/checks/${f}`, "utf8"));
  const concept = course.modules.flatMap((m) => m.concepts).find((c) => c.id === id);
  for (const width of [375, 1280]) {
    const page = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(base + concept.path, { waitUntil: "networkidle" });
    await page.waitForSelector("[data-checks] > *", { state: "attached" });
    const at = `${id} @${width}`;
    check(await page.locator("[data-checks]").evaluateAll((els) => els.every((e) => e.children.length > 0 && !/could not be loaded/.test(e.textContent))), `${at}: every slot is filled`);

    if (Number(id.slice(1, 3)) >= 4) {
      await page.evaluate(async () => (await import(new URL("assets/js/widgets.mjs", new URL(document.querySelector('meta[name="site-root"]').content, document.baseURI)))).mountAllLazy());
      for (const it of data.items.filter((i) => i.slot === "predict")) {
        const seen = await numbersAbove(page, it.id), answer = resolveAnswer(it, answers);
        check(seen.length > 0, `${at} ${it.id}: the scan above the question found some numbers`);
        check(!seen.some((n) => Math.abs(n - answer) < 1e-9) || SHOWN_ABOVE_OK[`${id} ${it.id}`], `${at} ${it.id}: the answer (${answer}) is not shown above its question`);
      }
    }
    for (const it of data.items.filter((i) => i.slot === "predict")) {
      const box = page.locator(`[data-predict="${it.id}"]`);
      const input = box.locator("input"), feedback = box.locator(".feedback");
      const exact = resolveAnswer(it, answers), whole = Math.round(exact);
      const right = Math.abs(exact - whole) < 1e-9 ? whole : exact;   // what a learner would type: 1, not 0.9999999999999998
      check(await box.locator("label").count() === 1 && await input.getAttribute("id") !== null, `${at} ${it.id}: the input has a label`);
      await box.locator("[data-check]").click();
      check(/Commit to a guess/.test(await feedback.innerText()), `${at} ${it.id}: an empty answer asks for a guess`);
      await input.fill(String(right + 1));
      await box.locator("[data-check]").click();
      check(await feedback.evaluate((e) => e.classList.contains("try")) && (await feedback.innerText()).includes("Not quite"), `${at} ${it.id}: a wrong answer is amber "Not quite"`);
      await input.fill(String(right));
      await box.locator("[data-check]").click();
      check(await feedback.evaluate((e) => e.classList.contains("ok")) && /Yes/.test(await feedback.innerText()), `${at} ${it.id}: the right answer (${right}) says Yes`);
      check(!/\{answer\}/.test(await feedback.innerText()), `${at} ${it.id}: the explanation has no unfilled token`);
      const hint = box.locator(".hint-text");
      check(await hint.isHidden(), `${at} ${it.id}: hint starts hidden`);
      await box.locator("[data-hint]").click();
      check(await hint.isVisible(), `${at} ${it.id}: Hint shows the hint`);
    }
    for (const it of data.items.filter((i) => i.slot === "spot")) {
      const box = page.locator(".spot-it", { hasText: it.prompt.slice(0, 40) });
      check(await box.count() === 1, `${at} ${it.id}: one Spot it block`);
      for (const [j, c] of it.choices.entries()) {
        await box.locator(".radio-row").filter({ has: page.getByText(c.text, { exact: true }) }).locator("input").check();
        const fb = box.locator(".feedback");
        check(await fb.count() === 0, `${at} ${it.id}: choosing ${j + 1} shows no feedback yet`);
        await box.locator("[data-check]").click();
        check(await fb.evaluate((e, cls) => e.classList.contains(cls), c.correct ? "ok" : "try") && (await fb.innerText()).includes(c.why), `${at} ${it.id}: choice ${j + 1} gives ${c.correct ? "ok" : "amber"} with its reason`);
      }
    }
    for (const it of data.items.filter((i) => i.slot === "reveal")) {
      const d = page.locator("details.reveal", { hasText: it.reasoning.slice(0, 30) });
      check(await d.count() === 1 && !(await d.evaluate((e) => e.open)), `${at} ${it.id}: reveal starts closed`);
      await d.locator("summary").click();
      check(await d.evaluate((e) => e.open) && await d.locator("p").isVisible(), `${at} ${it.id}: opening it shows the reasoning`);
    }
    for (const it of data.items.filter((i) => i.slot === "explain")) {
      const box = page.locator(".explain-back", { hasText: it.prompt.slice(0, 30) });
      const model = box.locator(".model-answer");
      check(await model.isHidden(), `${at} ${it.id}: model answer starts hidden`);
      await box.locator("[data-reveal]").click();
      check(await model.isHidden(), `${at} ${it.id}: an empty attempt does not reveal the model answer`);
      await box.locator("textarea").fill("my attempt");
      await box.locator("[data-reveal]").click();
      check(await model.isVisible(), `${at} ${it.id}: after writing, the model answer shows`);
    }
    check(errors.length === 0, `${at}: no console errors (${errors.join("; ")})`);
    await page.context().close();
  }
}
await browser.close(); close();
console.log(`checks e2e: ${checks - failures}/${checks} passed over ${files.length} concept file(s)`);
process.exit(failures ? 1 : 0);
