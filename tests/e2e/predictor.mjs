// E2E for the live demo of the tiny next-word predictor (assets/js/predictor.mjs):
//   1. nothing starts by itself; with the real worker: Train, Pause (the step stands still), Continue, Start over, all by keyboard;
//   2. a run that ends badly (a stand-in worker sends the result): the stuck message, both ways on, the keyboard and the announcement;
//   3. a run that ends well; a slow device; a tab out of sight; a browser without the worker; a trained file that is missing or belongs to other stories;
//   4. the story, the look underneath, and the search; no sideways scroll at 320, 390 and 1280 px; no page errors.
// It never trains to the end: how well a start does can differ between machines. Run: node tests/e2e/predictor.mjs   (Playwright needed; prints SKIPPED and exits 1 otherwise)
import { requirePlaywright, serveStatic } from "../../tools/lib/playwright.mjs";

const pw = await requirePlaywright("predictor e2e");
const { base, close } = await serveStatic();
const browser = await pw.chromium.launch(), PAGE = "tests/pages/predictor/";
let failures = 0, checks = 0;
const check = (ok, label) => { checks++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };
// Ends at once with a given score. It answers "start" only, as the real one does.
const standIn = (attention, { pace = 12, finish = true } = {}) => `
  self.addEventListener("message", ({ data }) => { if (data.type !== "start") return;
    postMessage({ type: "pace", seconds: ${pace} });
    const score = { window: { place: 12, colour: 11, bits: 0.9 }, attention: ${JSON.stringify({ ...attention, bits: 0.7 })} };
    for (const step of [20, 40]) postMessage({ type: "update", step, loss: [3 - step / 20, 2.5 - step / 20], tables: {} });
    ${finish ? 'postMessage({ type: "done", step: 1200, tables: {}, score });' : ""} });`;
async function open({ width = 1280, worker = null, trained = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } }), page = await ctx.newPage(), errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (worker) await page.route("**/predictor-worker.mjs", (r) => (worker === "none" ? r.abort() : r.fulfill({ contentType: "text/javascript", body: worker })));
  if (trained) await page.route("**/trained-demo.json", trained);
  await page.goto(base + PAGE, { waitUntil: "networkidle" });
  await page.evaluate(async () => { (await import("/assets/js/widgets.mjs")).mountAllLazy(); });
  await page.waitForSelector(".predictor-story .gap");
  const note = page.locator(".predictor-note");
  await note.evaluate((n) => { window.said = [n.textContent]; new MutationObserver(() => window.said.push(n.textContent)).observe(n, { childList: true, characterData: true, subtree: true }); });
  return { ctx, page, errors, note, press: async (name) => { await page.getByRole("button", { name, exact: true }).focus(); await page.keyboard.press("Enter"); }, buttonThere: (name) => page.getByRole("button", { name, exact: true }).isVisible(), step: async () => Number((await page.locator('[data-widget="predictor"] .readout-row').first().textContent()).match(/\d+/)?.[0]), said: () => page.evaluate(() => window.said), waitNote: (re) => page.waitForFunction((s) => new RegExp(s).test(document.querySelector(".predictor-note").textContent), re.source, { timeout: 15000 }).then(() => true, () => false) };
}

{ // 1. the real worker
  const t = await open(); let workers = 0; t.page.on("worker", () => workers++);
  await t.page.waitForTimeout(500);
  check((await t.step()) === 0 && workers === 0 && t.page.workers().length === 0, "nothing starts by itself");
  check((await t.note.getAttribute("role")) === "status", "the note is a status");
  await t.press("Train both");
  await t.page.waitForFunction(() => Number(document.querySelector('[data-widget="predictor"] .readout-row').textContent.match(/\d+/)[0]) > 20, null, { timeout: 30000 });
  check(await t.buttonThere("Pause"), "the button reads Pause while training");
  const before = (await t.said()).length; await t.page.waitForTimeout(600);
  check((await t.said()).length === before, "steps are not announced");
  check((await t.page.locator('[data-widget="predictor"] .readout').getAttribute("aria-live")) === "off", "the step counter is not a live region");
  await t.press("Pause"); await t.page.waitForTimeout(400); const at = await t.step(); await t.page.waitForTimeout(500);
  check((await t.step()) === at && at > 0, "Pause holds the step still"); check(/Paused/.test(await t.note.textContent()), "Pause is announced");
  await t.press("Continue"); await t.page.waitForFunction((s) => Number(document.querySelector('[data-widget="predictor"] .readout-row').textContent.match(/\d+/)[0]) > s, at, { timeout: 30000 });
  check(true, "Continue goes on");
  await t.page.evaluate(() => { Object.defineProperty(document, "hidden", { get: () => true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  check(await t.waitNote(/out of sight/), "a tab out of sight pauses the training");
  await t.press("Start over"); for (let i = 0; i < 30 && t.page.workers().length; i++) await t.page.waitForTimeout(100);   // a stopped worker leaves the list a moment later
  check((await t.step()) === 0 && /random start 2/.test(await t.note.textContent()) && t.page.workers().length === 0, "Start over clears the run, stops the worker and takes a new start");
  check(t.errors.length === 0, `page errors: ${t.errors}`); await t.ctx.close();
}
for (const width of [390, 1280]) { // 2. stuck
  const t = await open({ width, worker: standIn({ place: 60, colour: 9 }) });
  await t.press("Train both"); check(await t.waitNote(/got stuck/), `${width}: a failed run says that it got stuck`);
  const text = await t.note.textContent(); check(/60 of 60 places/.test(text) && /9 of 60 colours/.test(text), `${width}: the message gives the score (${text})`);
  check((await t.said()).filter((s) => /got stuck/.test(s)).length === 1, `${width}: the result is announced once`);
  check((await t.buttonThere("Try another start")) && (await t.buttonThere("Show a trained model")), `${width}: both ways on are there`);
  check(await t.page.evaluate(() => document.activeElement?.textContent === "Try another start"), `${width}: keyboard focus stays on the button`);
  check(!(await t.page.evaluate(() => /finished/i.test(document.querySelector(".predictor-note").textContent))), `${width}: it does not sound like a success`);
  await t.page.keyboard.press("Enter");
  check(await t.waitNote(/got stuck/), `${width}: Try another start trains again`); check((await t.said()).some((s) => /random start 2/.test(s)), `${width}: with the next random start`);
  await t.page.keyboard.press("Tab"); await t.page.keyboard.press("Tab"); check(await t.page.evaluate(() => document.activeElement?.textContent === "Show a trained model"), `${width}: Tab reaches Show a trained model`);
  await t.page.keyboard.press("Enter"); check(await t.waitNote(/trained earlier/), `${width}: Show a trained model works`);
  const cells = await t.page.locator('[data-widget="predictor"] td').allTextContents(); check(Number(cells.at(-1)) >= 59 && Number(cells.at(-3)) >= 59, `${width}: and it answers (${cells})`);
  check(t.errors.length === 0, `${width}: page errors: ${t.errors}`); await t.ctx.close();
}
{ // 3. the other endings
  const good = await open({ worker: standIn({ place: 59, colour: 60 }) }); await good.press("Train both"); check(await good.waitNote(/Training is finished.*59 of 60/), "a good run says so, with its score"); await good.ctx.close();
  const slow = await open({ worker: standIn({ place: 0, colour: 0 }, { pace: 90, finish: false }) }); await slow.press("Train both"); check(await slow.waitNote(/take a while.*Show a trained model/), "a slow device gets the trained model suggested"); check(await slow.buttonThere("Pause"), "and the training goes on"); await slow.ctx.close();
  const none = await open({ worker: "none" }); await none.press("Train both"); check(await none.waitNote(/can’t run the training here.*trained earlier/), "without a worker the trained model is shown, with the reason"); await none.ctx.close();
  const gone = await open({ trained: (r) => r.fulfill({ status: 404, body: "" }) }); await gone.press("Show a trained model"); check(await gone.waitNote(/couldn’t be loaded/), "a missing trained file is said"); await gone.ctx.close();
  const other = await open({ trained: (r) => r.fulfill({ contentType: "application/json", body: '{"patterns":"0"}' }) }); await other.press("Show a trained model"); check(await other.waitNote(/couldn’t be loaded/), "a trained file for other stories is not used"); check(other.errors.length === 0, "and causes no error"); await other.ctx.close();
}
for (const width of [320, 390, 1280]) { // 4. story, underneath, search, layout
  const t = await open({ width }); await t.press("Show a trained model"); await t.waitNote(/trained earlier/);
  const story = '[data-widget="predictor-story"]', rows = () => t.page.locator(`${story} .readout-row`).allTextContents(), one = await rows();
  check(/school/.test(one[0]), `${width}: the first story asks for its place (${one[0]})`);
  await t.page.getByLabel("What colour?").check(); const two = await rows(); check(two[0] !== one[0], `${width}: the other question changes the answer`);
  await t.press("Another story"); check(/Story 2/.test((await rows())[0]), `${width}: Another story moves on`);
  await t.page.locator(`${story} .predictor-under > summary`).focus(); await t.page.keyboard.press("Enter");
  await t.page.waitForSelector(`${story} .predictor-rows .a`);
  const shares = (await t.page.locator(`${story} .predictor-rows .a`).allTextContents()).map((v) => Number(v.replace("<0.001", "0"))); check(shares.length > 10 && Math.abs(shares.reduce((a, b) => a + b, 0) - 1) < 0.02, `${width}: the shares underneath add up to 1`);
  const links = await t.page.locator(`${story} a`).evaluateAll((l) => l.map((a) => a.href)); for (const href of links) check((await t.page.request.get(href)).ok(), `${width}: ${href} exists`);
  await t.page.locator(`${story} .predictor-rows summary`).nth(3).click(); await t.page.getByLabel("Show all 32 numbers").check();
  check((await t.page.locator(`${story} .predictor-rows details[open] dd`).first().textContent()).split(",").length === 32, `${width}: all 32 numbers on request`);
  await t.page.locator("summary", { hasText: "training text" }).click(); const items = t.page.locator(".predictor-text li"); check((await items.count()) === 25, `${width}: 25 stories at first`);
  await t.press("Show 25 more"); check((await items.count()) === 50, `${width}: 25 more on request`);
  await t.page.getByLabel("Find a word").fill("camp"); check((await t.page.locator(".predictor-text mark").count()) > 0 && (await items.count()) === 25, `${width}: the search marks the word`);
  await t.page.getByLabel("Find a word").fill("zebra"); check((await items.count()) === 0 && /^0 of 400/.test(await t.page.locator("[data-predictor-text] [role=status]").textContent()), `${width}: nothing found is said`);
  check(await t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: no sideways scroll`); check(t.errors.length === 0, `${width}: page errors: ${t.errors}`); await t.ctx.close();
}
await browser.close(); await close();
console.log(`predictor e2e: ${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
