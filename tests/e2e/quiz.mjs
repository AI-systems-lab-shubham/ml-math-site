// E2E: Spot it order and Check my answer, and the saved first attempts.
//  - every page: options, reasons and the correct one are those in the source, in an order that varies;
//  - every page at 375 and 1280: the block is as high just before its button is added and its options shuffled as just after;
//  - the button row's reserved height equals its real height, and the button is at least 44px high;
//  - choosing (keyboard, mouse, touch) records and shows nothing; the button does; nothing chosen asks for a choice;
//  - Predict, every question of every page: a whole answer refuses a decimal and saves nothing, and is still marked right;
//    a decimal answer (none in the course today, so substituted here) still accepts decimals;
//  - the first attempt survives a retry, a reload, export and import, and a second tab; blocked storage and slow loads work.
// Run: node tests/e2e/quiz.mjs   (Playwright needed; prints SKIPPED and exits 1 otherwise)
// CPU_SLOWDOWN=6 node tests/e2e/quiz.mjs   runs every page with the CPU slowed that many times.
import { readFileSync } from "node:fs";
import { requirePlaywright, serveStatic, siteRoot } from "../../tools/lib/playwright.mjs";

const pw = await requirePlaywright("quiz e2e");
const { base, close } = await serveStatic();
const browser = await pw.chromium.launch();
const course = JSON.parse(readFileSync(`${siteRoot}/data/course.json`, "utf8"));
const concepts = course.modules.flatMap((m) => m.concepts).filter((c) => c.status === "built");
let failures = 0, checks = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };
const same = (a, b, label) => check(JSON.stringify(a) === JSON.stringify(b), `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);

const KEY = "mlmath:progress:v1";
const quizOf = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}").quiz ?? {}, KEY);
const optionsOf = (page) => page.locator(".spot-it").evaluate((el) => [...el.querySelectorAll(".radio-row")].map((r) => {
  const i = r.querySelector("input");
  return { text: r.textContent.trim(), why: i.dataset.why, correct: i.hasAttribute("data-correct") };
}));
const slowdown = Number(process.env.CPU_SLOWDOWN ?? 1);
const slow = async (page) => {
  if (slowdown > 1) await (await page.context().newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: slowdown });
  return page;
};
const newPage = async (options = {}, random = null) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  await context.addInitScript(() => {
    // mountSpotIt works in one go, so its first and last steps are caught here. The first is an append inside a block that is in
    // the page (Module 3 builds its block outside the page, then inserts it: those appends are not counted); the last sets is-ready.
    window.__spot = {};
    const measure = (el) => ({ height: el.getBoundingClientRect().height, button: !!el.querySelector("[data-check]") });
    const append = Element.prototype.append, add = DOMTokenList.prototype.add;
    Element.prototype.append = function (...nodes) {
      const el = this.isConnected && !window.__spot.before && this.closest(".spot-it:not(.is-ready)");
      if (el) window.__spot.before = measure(el);
      return append.apply(this, nodes);
    };
    DOMTokenList.prototype.add = function (...names) {
      add.apply(this, names);
      const el = names.includes("is-ready") && !window.__spot.after && document.querySelector(".spot-it.is-ready");
      if (el) window.__spot.after = measure(el);
    };
  });
  if (random !== null) await context.addInitScript((r) => { Math.random = () => r; }, random);
  const page = await slow(await context.newPage());
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  return page;
};
const open = async (page, id) => {
  await page.goto(base + concepts.find((c) => c.id === id).path, { waitUntil: "networkidle" });
  await page.waitForSelector(".spot-it.is-ready .radio-row");
};

// ---- every page at both widths: two at a time ----
const positions = {};
const queue = [375, 1280].flatMap((width) => concepts.map((c) => [c, width])).map((job, i, all) => [...job, (i + 0.5) / all.length]);
const byText = (a, b) => (a.text < b.text ? -1 : 1);
async function sweep() {
  for (let job; (job = queue.shift());) {
    const [c, width, random] = job;
    const html = readFileSync(`${siteRoot}/${c.path}index.html`, "utf8");
    const page = await newPage({ viewport: { width, height: 900 } }, random);
    await open(page, c.id);
    const { before, after } = await page.evaluate(() => window.__spot);
    check(before?.button === false && after?.button === true, `${c.id} @${width}: measured before the button is added and after`);
    check(Math.abs(before?.height - after?.height) < 0.5, `${c.id} @${width}: adding the button and shuffling keep the height (${before?.height} / ${after?.height})`);
    const got = await optionsOf(page);
    let want;
    if (/data-checks="spot"/.test(html)) {
      want = JSON.parse(readFileSync(`${siteRoot}/data/checks/${c.id}.json`, "utf8")).items.find((it) => it.slot === "spot").choices.map((o) => ({ text: o.text, why: o.why, correct: o.correct === true }));
    } else {
      // The page's own HTML, parsed without running anything. Numbers filled in by data-calc are left out of the comparison.
      want = await page.evaluate((h) => [...new DOMParser().parseFromString(h, "text/html").querySelectorAll(".spot-it .radio-row")].map((r) => {
        const input = r.querySelector("input");
        const calc = [...r.querySelectorAll("[data-calc]")].map((e) => e.dataset.calc);
        const live = [...document.querySelectorAll(".spot-it .radio-row")].find((x) => x.querySelector("input").dataset.why === input.dataset.why);
        r.querySelectorAll("[data-calc]").forEach((e, n) => { e.textContent = live?.querySelectorAll("[data-calc]")[n]?.textContent ?? "?"; });
        return { text: r.textContent.trim(), why: input.dataset.why, correct: input.hasAttribute("data-correct"), calc };
      }).map(({ calc, ...o }) => o), html);
    }
    same([...got].sort(byText), [...want].sort(byText), `${c.id} @${width}: options, reasons and the correct one are unchanged`);
    const pos = got.findIndex((o) => o.correct);
    positions[pos] = (positions[pos] ?? 0) + 1;
    const h = await page.locator(".spot-it [data-check]").evaluate((b) => b.getBoundingClientRect().height);
    check(h >= 44, `${c.id} @${width}: the button is at least 44px high (${h})`);
    check(page.errors.length === 0, `${c.id} @${width}: no page errors (${page.errors.join("; ")})`);
    await page.context().close();
  }
}
await Promise.all([sweep(), sweep()]);
check([0, 1, 2].every((p) => positions[p] >= 3), `the correct option appears in every position across pages (${JSON.stringify(positions)})`);

// ---- the reserved height is the real height ----
for (const width of [375, 390, 1280]) {
  const heights = [];
  for (const scripts of [false, true]) {
    const page = await newPage({ viewport: { width, height: 900 } });
    if (!scripts) await page.route("**/foundations.mjs", (r) => r.abort());
    await page.goto(base + "modules/00-foundations/slope/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    heights.push(await page.locator(".spot-it").evaluate((e) => e.getBoundingClientRect().height));
    await page.context().close();
  }
  check(Math.abs(heights[0] - heights[1]) < 0.5, `@${width}: the block is as high before the script as after (${heights.join(" / ")})`);
}

// ---- answering: an inline page and a data/checks page ----
const CASES = [["m00-slope", "spot-slope"], ["m03-trace", "spot-m03-trace-table"]];
for (const [id, item] of CASES) {
  const key = `${id}/${item}`;
  const page = await newPage();
  await open(page, id);
  const spot = page.locator(".spot-it"), button = spot.locator("[data-check]"), box = spot.locator(".feedback"), status = spot.locator("[role=status]");
  const right = spot.locator("input[data-correct]"), wrong = spot.locator("input:not([data-correct])").first();
  const onButton = () => button.evaluate((b) => b === document.activeElement);
  const order = await optionsOf(page);
  check(await status.count() === 1 && (await status.innerText()) === "", `${id}: an empty status region is there from the start`);

  await button.click();
  check(/Choose an option first/.test(await status.innerText()), `${id}: nothing chosen asks for a choice`);
  check(await onButton(), `${id}: focus stays on the button after an empty press`);
  same(await quizOf(page), {}, `${id}: nothing chosen records nothing`);

  // Arrow keys through all the options, then leave the group: only the selection changes.
  await spot.locator("input").first().focus();
  const seen = new Set();
  for (let i = 0; i < order.length; i++) {
    await page.keyboard.press(i ? "ArrowDown" : "Space");
    seen.add(await spot.locator("input:checked").getAttribute("data-why"));
    check(await box.count() === 0, `${id}: arrow step ${i + 1} shows no feedback`);
  }
  same([...seen], order.map((o) => o.why), `${id}: the arrow keys visit every option in the order shown`);
  await page.keyboard.press("Tab");
  check(await onButton(), `${id}: Tab goes from the options to the button`);
  await page.waitForTimeout(1200);
  same(await quizOf(page), {}, `${id}: browsing and leaving the group records nothing`);
  check(await box.count() === 0, `${id}: leaving the group shows no feedback`);

  await wrong.check();
  same(await quizOf(page), {}, `${id}: a click on an option records nothing`);
  await button.focus();
  await page.keyboard.press("Enter");
  check(await box.evaluate((e) => e.classList.contains("try")) && (await status.innerText()).includes(await wrong.getAttribute("data-why")), `${id}: a wrong check is amber with its own reason, in the status region`);
  check(await onButton(), `${id}: focus stays on the button after a check`);
  const first = await quizOf(page);
  same(Object.keys(first), [key], `${id}: one record under its key`);
  check(first[key]?.correct === false && first[key]?.hint === false && !Number.isNaN(Date.parse(first[key]?.at)), `${id}: the record is wrong, no hint, with a time`);

  await right.check();
  check(await box.count() === 0, `${id}: changing the selection clears the feedback`);
  await button.click();
  check(await box.evaluate((e) => e.classList.contains("ok")), `${id}: checking again gives the new feedback`);
  same(await quizOf(page), first, `${id}: the retry does not change the record`);
  same(await optionsOf(page), order, `${id}: the order never changes while answering`);

  // A second tab, opened before and after.
  const tab = await slow(await page.context().newPage());
  await open(tab, id);
  await tab.locator(".spot-it input[data-correct]").check();
  await tab.locator(".spot-it [data-check]").click();
  same(await quizOf(tab), first, `${id}: a second tab does not overwrite the first attempt`);
  await tab.close();

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(".spot-it.is-ready");
  same(await quizOf(page), first, `${id}: the record survives a reload`);
  check(await spot.locator("input:checked").count() === 0, `${id}: no choice is restored after a reload`);

  // Export here, import in a fresh browser profile that already has a later answer.
  await page.goto(base, { waitUntil: "networkidle" });
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("[data-export]").click()]);
  const file = await download.path();
  const other = await newPage();
  await open(other, id);
  await other.locator(".spot-it input[data-correct]").check();
  await other.locator(".spot-it [data-check]").click();
  const later = await quizOf(other);
  await other.goto(base, { waitUntil: "networkidle" });
  await other.locator("[data-import-file]").setInputFiles({ name: "p.json", mimeType: "application/json", buffer: readFileSync(file) });
  await other.getByRole("button", { name: "Undo import" }).waitFor();
  same(await quizOf(other), first, `${id}: import keeps the earliest first attempt`);
  await other.getByRole("button", { name: "Undo import" }).click();
  same(await quizOf(other), later, `${id}: Undo import puts the earlier state back`);
  check(page.errors.length + other.errors.length === 0, `${id}: no page errors (${[...page.errors, ...other.errors].join("; ")})`);
  await page.context().close(); await other.context().close();
}

// ---- touch ----
{
  const page = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await open(page, "m00-slope");
  const spot = page.locator(".spot-it");
  await spot.locator(".radio-row").nth(1).tap();
  check(await spot.locator("input").nth(1).isChecked() && await spot.locator(".feedback").count() === 0, "touch: a tap selects and shows no feedback");
  same(await quizOf(page), {}, "touch: a tap on an option records nothing");
  await spot.locator("[data-check]").tap();
  check(await spot.locator(".feedback").isVisible() && Object.keys(await quizOf(page)).length === 1, "touch: tapping the button checks and records");
  await page.context().close();
}

// ---- Predict, and Explain it back ----
{
  const page = await newPage();
  await open(page, "m00-slope");
  const p = page.locator("[data-predict]"), input = p.locator("input"), button = p.locator("[data-check]");
  await button.click();
  await input.fill("2.5"); await button.click();
  same(await quizOf(page), {}, "Predict: an empty answer and a non-whole one do not count");
  await p.locator("[data-hint]").click(); await p.locator("[data-hint]").click();   // opened, then closed
  await input.fill("2"); await button.click();
  const first = await quizOf(page);
  check(first["m00-slope/slope"]?.correct === true && first["m00-slope/slope"]?.hint === true, `Predict: the first valid answer is saved with the hint noted (${JSON.stringify(first)})`);
  await input.fill("7"); await button.click();
  same(await quizOf(page), first, "Predict: a later answer does not change it");
  await page.locator(".explain-back textarea").fill("my secret words");
  await page.locator(".explain-back [data-reveal]").click();
  check(!(await page.evaluate(() => JSON.stringify({ ...localStorage }))).includes("secret"), "Explain it back text is not saved");
  await page.context().close();
}

// ---- Predict on every page: whole answers refuse decimals ----
// The page's own resolvers are read (or replaced) through a copy of quiz.mjs that also puts them on window.
const quizSource = readFileSync(`${siteRoot}/assets/js/quiz.mjs`, "utf8");
const HOOK = "const conceptId =";
check(quizSource.split(HOOK).length === 2, "quiz.mjs still has the one line the Predict checks hook into");
const exposePredictions = (page, before = "") => page.route("**/assets/js/quiz.mjs", (r) => r.fulfill({
  contentType: "text/javascript", body: quizSource.replace(HOOK, `${before} window.__predictions = predictions; ${HOOK}`),
}));
const isWhole = (n) => Math.abs(n - Math.round(n)) < 1e-9;
let wholeQuestions = 0;
const predictQueue = [...concepts];
async function predictSweep() {
  for (let c; (c = predictQueue.shift());) {
    const page = await newPage();
    await exposePredictions(page);
    await open(page, c.id);
    const questions = await page.evaluate(() => [...document.querySelectorAll("[data-predict]")].map((h) => [h.dataset.predict, window.__predictions[h.dataset.predict]().expected]));
    check(questions.length > 0, `${c.id}: has a Predict question`);
    for (const [id, expected] of questions) {
      const box = page.locator(`[data-predict="${id}"]`), key = `${c.id}/${id}`;
      const answer = async (value) => { await box.locator("input").fill(String(value)); await box.locator("[data-check]").click(); return box.locator(".feedback").innerText(); };
      const saved = await quizOf(page);
      if (isWhole(expected)) {
        wholeQuestions++;
        for (const decimal of [1.5, Math.round(expected) + 0.5]) {
          const text = await answer(decimal);
          check(/Whole numbers only here/.test(text), `${key} (answer ${expected}): ${decimal} is refused, got "${text}"`);
          same(await quizOf(page), saved, `${key}: ${decimal} saves nothing`);
        }
      }
      const text = await answer(isWhole(expected) ? Math.round(expected) : expected);
      check(/Yes\./.test(text), `${key}: the right answer is marked right, got "${text}"`);
      check((await quizOf(page))[key]?.correct === true, `${key}: the right answer is saved as a right first attempt`);
    }
    check(page.errors.length === 0, `${c.id}: no page errors while answering (${page.errors.join("; ")})`);
    await page.context().close();
  }
}
await Promise.all([predictSweep(), predictSweep()]);
for (const [expected, typed, wrong] of [[2.5, "2.5", "2.4"], [0.1 + 0.2, "0.3", "0.5"], [2.000001, "2.000001", "2.5"]]) {
  for (const [value, ok] of [[typed, true], [wrong, false]]) {
    const page = await newPage();
    await exposePredictions(page, `predictions = { slope: () => ({ expected: ${expected}, explain: "" }) };`);
    await open(page, "m00-slope");
    const box = page.locator("[data-predict]");
    await box.locator("input").fill(value);
    await box.locator("[data-check]").click();
    const text = await box.locator(".feedback").innerText();
    check((ok ? /Yes\./ : /Not quite/).test(text), `decimal answer ${expected}: ${value} is graded ${ok ? "right" : "wrong"}, got "${text}"`);
    check((await quizOf(page))["m00-slope/slope"]?.correct === ok, `decimal answer ${expected}: ${value} is saved`);
    await page.context().close();
  }
}

// ---- blocked storage ----
{
  const page = await newPage();
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } }));
  await open(page, "m00-slope");
  await page.locator(".spot-it input[data-correct]").check();
  await page.locator(".spot-it [data-check]").click();
  check(await page.locator(".spot-it .feedback.ok").isVisible() && page.errors.length === 0, `blocked storage: checking still works (${page.errors.join("; ")})`);
  await page.context().close();
}

// ---- slow loads ----
{
  const page = await newPage();
  let release;
  const held = new Promise((r) => { release = r; });
  await page.route("**/data/course.json", async (r) => { await held; await r.continue(); });
  await page.goto(base + "modules/00-foundations/slope/", { waitUntil: "load" });
  await page.locator(".spot-it input[data-correct]").check();
  await page.locator(".spot-it [data-check]").click();
  const answered = Date.now();
  same(await quizOf(page), {}, "slow course.json: nothing saved yet");
  await page.waitForTimeout(400);
  release();
  await page.waitForFunction((k) => localStorage.getItem(k)?.includes("spot-slope"), KEY);
  const rec = (await quizOf(page))["m00-slope/spot-slope"];
  check(rec.correct === true && Date.parse(rec.at) <= answered, "slow course.json: the early answer is saved with the time it was given");
  await page.context().close();
}
for (const how of ["focus", "check"]) {
  // Math.random = 0 gives this question an order other than the source order, which the control below confirms.
  const source = [...readFileSync(`${siteRoot}/modules/00-foundations/slope/index.html`, "utf8").matchAll(/data-why="([^"]*)"/g)].map((m) => m[1]);
  const control = await newPage({}, 0);
  await open(control, "m00-slope");
  check((await optionsOf(control)).map((o) => o.why).join() !== source.join(), "control: this seed does reorder");
  await control.context().close();
  const page = await newPage({}, 0);
  let release;
  const held = new Promise((r) => { release = r; });
  await page.route("**/foundations.mjs", async (r) => { await held; await r.continue(); });
  await page.goto(base + "modules/00-foundations/slope/", { waitUntil: "commit" });
  await page.locator(".spot-it input").nth(1)[how]();
  release();
  await page.waitForSelector(".spot-it.is-ready");
  same((await optionsOf(page)).map((o) => o.why), source, `an option already ${how}ed before the script: the order is left alone`);
  await page.context().close();
}

await browser.close(); await close();
console.log(`quiz e2e: ${checks - failures}/${checks} passed over ${concepts.length} pages, ${wholeQuestions} whole-number Predict questions; correct option by position ${JSON.stringify(positions)}`);
process.exit(failures ? 1 : 0);
