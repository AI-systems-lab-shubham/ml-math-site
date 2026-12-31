// CI runs verify.mjs --full as parallel parts (.github/workflows/verify.yml). Together they must be exactly --full:
// every step once, every ui page, and a final "verify" job that fails unless every part succeeded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const yml = readFileSync(join(root, ".github/workflows/verify.yml"), "utf8");
const [partJob, verifyJob] = ["part", "verify"].map((id) => yml.match(new RegExp(`^  ${id}:\\n((?:(?:    .*|  #.*)?\\n)*)`, "m"))?.[1] ?? "");
const parts = [...partJob.matchAll(/^ +- part: (\S+)\n +minutes: (\d+)\n +steps: (\S+)$/gm)].map(([, part, minutes, steps]) => ({ part, minutes: Number(minutes), steps: steps.split(",") }));

test("every --full step runs in exactly one CI part", () => {
  const plan = execFileSync("node", ["tools/verify.mjs", "--full", "--plan"], { cwd: root, encoding: "utf8" });
  const full = plan.match(/^tier: full; steps: (.+)$/m)[1].split(", ");
  assert.ok(full.includes("ui") && full.includes("ui-dark"));
  assert.equal(parts.length, partJob.match(/^ +- part:/gm)?.length, "a part this test cannot read");
  const listed = parts.flatMap((p) => p.steps);
  assert.deepEqual(full.filter((s) => !listed.includes(s)), [], "steps missing from the parts");
  assert.deepEqual(listed.filter((s, i) => listed.indexOf(s) !== i), [], "steps that run twice");
  assert.deepEqual(listed.filter((s) => !full.includes(s)), [], "steps that --full does not have");
});

// ui is not split between parts, so "no page left out" means nothing may narrow it. The command is compared word for word:
// adding --pages, --widths or --skip-ui fails here. To split ui by page, replace this with a check that the page lists
// cover every page in data/course.json (plus home and 404) exactly once.
test("each part runs its steps in full, on every page, without retries", () => {
  const runs = [...yml.matchAll(/^.*tools\/(?:verify|ui-verify)\.mjs.*$/gm)].map((m) => m[0].trim()).filter((l) => !l.startsWith("#"));
  assert.deepEqual(runs, ["run: node tools/verify.mjs --full --timings --only ${{ matrix.steps }}"]);
  assert.doesNotMatch(yml, /continue-on-error|^ +exclude:/m);
  assert.match(partJob, /^    timeout-minutes: \$\{\{ matrix\.minutes \}\}$/m);
  assert.ok(parts.every((p) => p.minutes > 0 && p.minutes < 60));
});

test("the final verify job fails unless every part succeeded", () => {
  assert.match(verifyJob, /^    needs: part$/m);
  assert.match(verifyJob, /^    if: always\(\)$/m);   // without it a failed part would leave this job skipped, not failed
  assert.match(verifyJob, /^          RESULT: \$\{\{ needs\.part\.result \}\}$/m);
  assert.match(verifyJob, /^          test "\$RESULT" = "success"$/m);
  assert.doesNotMatch(partJob, /^    if:/m);
});
