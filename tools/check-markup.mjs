// Fails when a page shows a learner raw markup or a leaked value: [[...]], **, LaTeX, undefined, NaN, [object Object].
// Usage: node tools/check-markup.mjs [--static] [--browser] [--pages m05-*,m06] [--root <dir>]
//   --static   (the default) every HTML file as it reads without JavaScript, plus the texts that scripts show from data/. Part of --fast.
//   --browser  every built page and the 404 page with JavaScript: the whole page, then every worked step, the widget controls one at a time
//              (not every combination), the answers and each glossary pop-up. A script error counts as a problem too. Part of --changed and --full.
import fs from "node:fs";
import path from "node:path";
import { rawMarkup, staticText, SPOKEN } from "./lib/raw-markup.mjs";
import { renderInline } from "../assets/js/course.mjs";
import { requirePlaywright, serveStatic, siteRoot } from "./lib/playwright.mjs";
import { defaultJobs } from "./lib/jobs.mjs";

const flag = (n) => process.argv.includes(n);
const arg = (n) => (flag(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const root = arg("--root") ? path.resolve(arg("--root")) : siteRoot;
const only = arg("--pages")?.split(",") ?? null;
let failures = 0;
const report = (where, text) => { for (const h of rawMarkup(text)) { failures++; console.error(`${where}: ${h.why} "${h.token}" in "${h.around}"`); } };
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));

if (flag("--static") || !flag("--browser")) {
  const files = ["index.html", "404.html", ...fs.readdirSync(path.join(root, "modules"), { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => `modules/${f}`)].sort();
  for (const f of files) report(f, staticText(fs.readFileSync(path.join(root, f), "utf8")));
  // Texts that only appear once a script has run. TeX fields are left out: they are meant to be LaTeX.
  const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
  report("data/course.json", staticText(strings(readJson("data/course.json")).map(renderInline).join("\n")));
  const glossary = readJson("data/glossary.json");
  for (const e of glossary.entries ?? glossary.terms) report(`data/glossary.json ${e.id}`, strings({ ...e, math: "" }).join("\n"));
  for (const [id, s] of Object.entries(glossary.symbols)) report(`data/glossary.json symbol ${id}`, s.meaning);
  const checks = fs.readdirSync(path.join(root, "data/checks")).filter((f) => f.endsWith(".json"));
  for (const f of checks) report(`data/checks/${f}`, strings(readJson(`data/checks/${f}`)).join("\n"));
  console.log(`static scan: ${files.length} page(s) without JavaScript, ${checks.length} question file(s), course and glossary texts: ${failures ? `${failures} problem(s)` : "ok"}`);
}

if (flag("--browser")) {
  const before = failures, course = readJson("data/course.json"), pages = [{ key: "home", url: "" }, { key: "404", url: "404.html" }];
  for (const m of course.modules.filter((x) => x.status === "built")) pages.push({ key: m.id, url: m.path }, ...m.concepts.filter((c) => c.status === "built").map((c) => ({ key: c.id, url: c.path })));
  const queue = pages.filter((p) => !only || only.some((o) => (o.endsWith("*") ? p.key.startsWith(o.slice(0, -1)) : p.key === o)));
  if (!queue.length) { console.error("no page matches --pages"); process.exit(1); }
  const pw = await requirePlaywright("check-markup --browser"), server = await serveStatic(root), base = server.base.replace(/\/?$/, "/");
  const browser = await pw.chromium.launch(), done = { pages: 0, steps: 0, controls: 0, answers: 0, popups: 0 };
  const scan = async ({ key, url }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" }), page = await ctx.newPage();
    page.on("pageerror", (e) => { failures++; console.error(`${key}: script error: ${e.message}`); });
    await page.goto(new URL(url, base).href, { waitUntil: "networkidle" });
    const { texts, count } = await page.evaluate(async (SPOKEN) => {
      const meta = document.querySelector('meta[name="site-root"]')?.content;
      if (document.querySelector("[data-widget]")) (await import(new URL("assets/js/widgets.mjs", meta ? new URL(meta, document.baseURI) : location.href))).mountAllLazy();
      const tick = () => new Promise((r) => setTimeout(r, 20));
      await new Promise((r) => setTimeout(r, 300));
      // All text, hidden parts included (hints, model answers and closed details are one press away), but not the TeX source kept inside rendered maths.
      const INLINE = /^(A|ABBR|B|CODE|EM|I|SMALL|SPAN|STRONG|SUB|SUP|MARK)$/i, chunks = new Set(), count = { steps: 0, controls: 0, answers: 0, popups: 0 };
      const read = (n) => {
        if (n.nodeType === 3) return n.textContent;
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|ANNOTATION)$/i.test(n.tagName)) return "";
        const labels = SPOKEN.map((a) => n.getAttribute(a)).filter(Boolean).map((t) => `\n${t}\n`).join("");
        const inner = [...n.childNodes].map(read).join("");
        return labels + (INLINE.test(n.tagName) ? inner : `\n${inner}\n`);
      };
      const look = (el = document.body) => read(el).split("\n").forEach((t) => { if (t.trim()) chunks.add(t); });
      chunks.add(document.title); look();
      const send = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));
      for (const host of document.querySelectorAll("[data-stepper]")) {
        const next = [...host.querySelectorAll("button")].find((b) => b.textContent.trim() === "Next step");
        for (let i = 0; next && !next.disabled && i < 30; i++) { next.click(); look(host); count.steps++; }
      }
      for (const host of document.querySelectorAll("[data-widget]")) {
        const all = (q) => [...host.querySelectorAll(q)];
        const work = async () => {
          for (const el of all('input[type="range"], input[type="number"]')) {
            const start = el.value, lo = el.min === "" ? -3 : Number(el.min), hi = el.max === "" ? 3 : Number(el.max);
            for (const v of [lo, (lo + hi) / 2, hi, 0, ...(el.type === "number" ? [""] : []), start]) { el.value = String(v); send(el, "input"); send(el, "change"); look(host); count.controls++; }
          }
          for (const el of all("select")) for (const o of [...el.options]) { el.value = o.value; send(el, "input"); send(el, "change"); look(host); count.controls++; }
        };
        await work();
        for (const el of all('input[type="radio"], input[type="checkbox"]')) { el.click(); await tick(); look(host); count.controls++; }
        for (const el of all("button")) for (let i = 0; i < 12 && el.isConnected && !el.disabled; i++) { el.click(); await tick(); look(host); count.controls++; }
        await work();
      }
      for (const box of document.querySelectorAll(".check")) {
        for (const el of box.querySelectorAll('input[type="number"], textarea')) { el.value = el.type === "number" ? "999" : "x"; send(el, "input"); }
        const buttons = () => [...box.querySelectorAll("button")].filter((b) => !b.disabled && !b.classList.contains("term"));
        for (const el of box.querySelectorAll('input[type="radio"]')) { el.click(); buttons().forEach((b) => b.click()); await tick(); look(box); count.answers++; }
        for (const b of buttons()) { b.click(); await tick(); look(box); count.answers++; }
      }
      const seen = new Set();
      for (const el of document.querySelectorAll("main .term[data-term], main [data-sym]")) {
        const id = el.dataset.term ?? `sym ${el.dataset.sym}`;
        if (seen.has(id)) continue;
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 })); await tick();
        const pop = document.querySelector(".glossary-popover");
        if (pop?.querySelector(".pop-kind")) { seen.add(id); look(pop); count.popups++; }
      }
      look();
      return { texts: [...chunks], count };
    }, SPOKEN);
    report(key, texts.join("\n"));
    done.pages++; for (const k in count) done[k] += count[k];
    if (flag("--verbose")) console.log(key, JSON.stringify(count));
    await ctx.close();
  };
  await Promise.all(Array.from({ length: defaultJobs() }, async () => { while (queue.length) await scan(queue.shift()); }));
  await browser.close(); server.close?.();
  if (!only && !done.popups) { failures++; console.error("no glossary pop-up opened: the scan has lost its way into them"); }
  console.log(`browser scan: ${done.pages} page(s), ${done.steps} worked steps, ${done.controls} widget settings, ${done.answers} answers, ${done.popups} pop-ups: ${failures - before ? `${failures - before} problem(s)` : "ok"}`);
}
process.exit(failures ? 1 : 0);
