// node --test scripts/clarify-spec.test.mjs
// Tests the clarify-spec checker against the shipped example spec and fixtures.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { checkSpec, fingerprint, missingPaths, runChecks, invokesCheckSpec, existenceOnly, logFailures, DEFAULT_CHECK_TIMEOUT_MS } from "../skills/clarify-spec/scripts/check-spec.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(root, "skills/clarify-spec/scripts/check-spec.mjs");
const CONTEXT = join(root, "scripts/fixtures/clarify-spec");
const EXAMPLE = readFileSync(join(root, "skills/clarify-spec/example-spec.md"), "utf8");
const QUESTIONS = readFileSync(join(CONTEXT, "questions-stage.md"), "utf8");

const ready = (text) => checkSpec(text, { root: CONTEXT });
const asked = (text) => checkSpec(text, { stage: "questions", root: CONTEXT });
const swap = (text, from, to) => {
  assert.ok(text.includes(from), "fixture lacks: " + from);
  return text.replace(from, to);
};
// Re-sign after an edit, so a test isolates one rule from the fingerprint gate.
const resign = (text) => {
  const fp = fingerprint(text);
  return text.replace(/^Fingerprint: .*$/m, "Fingerprint: " + fp).replace(/^Approved: .*$/m, 'Approved: "approve ' + fp + '" (owner, this conversation)');
};
const fails = (r, pattern) => {
  assert.equal(r.ok, false, "expected NOT READY");
  assert.ok(r.problems.some((p) => pattern.test(p)), "no problem matching " + pattern + " in:\n" + r.problems.join("\n"));
};
const cli = (text, ...args) => {
  const file = join(mkdtempSync(join(tmpdir(), "kata-spec-")), "spec.md");
  writeFileSync(file, text);
  return spawnSync(process.execPath, [SCRIPT, ...args, file], { encoding: "utf8" });
};

test("baseline: the shipped example is READY and the questions fixture passes its stage", () => {
  assert.deepEqual(ready(EXAMPLE).problems, []);
  assert.deepEqual(asked(QUESTIONS).problems, []);
  const r = cli(EXAMPLE, "--root", CONTEXT);
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /READY \(fingerprint [0-9a-f]{12}\)/);
});

test("no assumptions: a filled value without a source tag fails", () => {
  fails(ready(resign(swap(EXAMPLE, "- Columns: invoice number, customer, issue date, total, status [answer: Q1]", "- Columns: invoice number, customer, issue date, total, status"))), /Columns: no source tag/);
  fails(ready(resign(swap(EXAMPLE, "- Formats other than CSV [stated: \"a CSV export\"]", "- Formats other than CSV"))), /Out of scope .*no source tag/);
});

test("no assumptions: a quote must be in the ask, and an answer must name a real question", () => {
  fails(ready(resign(swap(EXAMPLE, '[stated: "so finance can pull the monthly numbers"]', '[stated: "so finance and sales can pull numbers"]'))), /Users: .*not in the Ask/);
  fails(ready(resign(swap(EXAMPLE, "[answer: Q2]\n- Columns", "[answer: Q9]\n- Columns"))), /\[answer: Q9\] names no question/);
});

test("self-derivation: a derived fact needs a concrete, declared citation", () => {
  fails(ready(resign(swap(EXAMPLE, "- Delimiter: semicolon [derived: README.md:9]", "- Delimiter: semicolon [derived]"))), /no citation is an assumption/);
  fails(ready(resign(swap(EXAMPLE, "- Delimiter: semicolon [derived: README.md:9]", "- Delimiter: semicolon [derived: docs/conventions.txt:3]"))), /not under Sources checked/);
});

test("self-derivation: asking for an answer the declared context already holds fails as derivable", () => {
  const derivable = swap(swap(QUESTIONS, "- Delimiter: semicolon [derived: README.md:9]", "- Delimiter: [blank: Q4]"),
    "no naming rule in README.md\n",
    "no naming rule in README.md\n- Q4 [Delimiter] Comma or semicolon? Changes the parser. — not derivable: assumed not documented\n");
  fails(asked(derivable), /Q4: README\.md:9 already gives Delimiter; derive it/);
});

test("self-derivation: every question says where the agent looked, and sources must exist", () => {
  fails(asked(swap(QUESTIONS, " — not derivable: no naming rule in README.md", "")), /Q3: no "not derivable" note/);
  fails(asked(swap(QUESTIONS, "- package.json\n- README.md\n- conversation\n", "")), /Sources checked is empty/);
  fails(asked(swap(QUESTIONS, "- conversation\n", "- conversation\n- docs/missing.txt\n")), /docs\/missing\.txt not found/);
});

test("blanks stay blank: a blank holding a value fails, and blanks block READY", () => {
  fails(asked(swap(QUESTIONS, "- Columns: [blank: Q1]", "- Columns: id, total [blank: Q1]")), /Columns: marked blank but holds a value/);
  fails(asked(swap(QUESTIONS, "- Columns: [blank: Q1]", "- Columns:")), /Columns: no source tag/);
  const stillBlank = resign(swap(EXAMPLE, "- Columns: invoice number, customer, issue date, total, status [answer: Q1]", "- Columns: [blank: Q1]"));
  fails(ready(stillBlank), /Columns: still blank; blocks sign-off/);
  assert.deepEqual(ready(stillBlank).blanks, ["Facts: Columns"]);
});

test("question generation: every blank has a question and every question maps to a blank", () => {
  fails(asked(swap(QUESTIONS, "- File name: [blank: Q3]", "- File name: [blank]")), /File name: blank with no question/);
  fails(asked(QUESTIONS + "- Q4 [Colour] What colour is the button? Changes nothing. — not derivable: no style guide\n"), /Q4: field "Colour" is not in Facts \(orphan question\)/);
});

test("question generation: minimal set (no duplicates, nothing already stated)", () => {
  fails(asked(QUESTIONS + "- Q4 [Columns] Which fields go in the file? — not derivable: none listed\n"), /Q4 and Q1 both ask about Columns/);
  fails(asked(QUESTIONS + "- Q4 [Users] Who will use the export? — not derivable: not in README.md\n"), /Q4: asks about Users, which is already stated/);
});

test("green-check format: requirements, unchanged list, hypotheses, and runnable checks", () => {
  fails(ready(resign(swap(EXAMPLE, "### Must not change\n- Invoice list behaviour [derived: README.md:12]\n  check: `npm test -- invoices-list.test.ts`\n", "### Must not change\n"))), /Must not change is empty/);
  fails(ready(resign(swap(EXAMPLE, "### Working hypotheses\n", "### Notes\n"))), /missing ### Working hypotheses/);
  fails(ready(resign(swap(EXAMPLE, "### Green means\n`npm test` passes", "### Green means\n\n### Pass\n`npm test` passes"))), /Green means is empty/);
  fails(ready(resign(swap(EXAMPLE, '  check: `npm test -- invoices-export.test.ts -t "file name"`\n', ""))), /Requirement "The file is named.*no check: or procedure:/);
  fails(ready(resign(swap(EXAMPLE, '  check: `npm test -- invoices-export.test.ts -t "header row"`', "  procedure: ask the owner if the header looks right"))), /judgment call/);
  fails(ready(resign(swap(EXAMPLE, '  check: `npm test -- invoices-export.test.ts -t "header row"`', "  check: header test passes"))), /needs a command in backticks/);
});

test("scope: both In scope and Out of scope are required and tagged", () => {
  fails(ready(resign(swap(EXAMPLE, "## Out of scope\n- Custom date ranges and all-time exports [answer: Q2]\n- Formats other than CSV [stated: \"a CSV export\"]\n", "## Out of scope\n"))), /Out of scope: needs at least one item/);
  fails(ready(resign(swap(EXAMPLE, "## In scope\n", "## Scope\n"))), /missing section: ## in scope/);
});

test("sign-off gate: no approval means NOT READY with a nonzero exit", () => {
  const r = cli(EXAMPLE.replace(/^Approved: .*\n/m, ""), "--root", CONTEXT);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /no approval recorded/);
  assert.match(r.stdout, /NOT READY/);
});

test("sign-off gate: any edit after approval voids it", () => {
  const edited = swap(EXAMPLE, "- Users: finance", "- Users: finance team");
  fails(ready(edited), /fingerprint [0-9a-f]{12} is stale/);
  const fp = fingerprint(EXAMPLE);
  fails(ready(EXAMPLE.replace('Approved: "approve ' + fp + '"', 'Approved: "approve 000000000000"')), /does not quote the current fingerprint/);
});

test("sign-off gate: delegated choices must be shown back, and blanks block even a matching sign-off", () => {
  fails(ready(EXAMPLE.replace(/^Delegated shown: .*\n/m, "")), /delegated Q3 not shown back/);
  const blank = resign(swap(EXAMPLE, "- Period: one calendar month per export [answer: Q2]", "- Period: [blank: Q2]"));
  assert.equal(ready(blank).ok, false);
  assert.ok(!ready(blank).problems.some((p) => /stale|no approval/.test(p)));
});

test("with --root, derived cites must stay inside the root and point at a real line", () => {
  fails(ready(resign(swap(EXAMPLE, "[derived: README.md:9]", "[derived: README.md:99]"))), /README\.md:99 is not a line in README\.md/);
  const outside = resign(swap(swap(EXAMPLE, "[derived: README.md:9]", "[derived: ../../README.md:1]"), "- README.md", "- README.md\n- ../../README.md"));
  fails(ready(outside), /outside/);
  assert.equal(checkSpec(resign(swap(EXAMPLE, "[derived: README.md:9]", "[derived: README.md:99]"))).ok, true, "no --root: cites are not checked");
});

test("a missing spec file is bad usage (exit 2) with a one-line error", () => {
  const r = spawnSync(process.execPath, [SCRIPT, join(tmpdir(), "no-such-spec-kata.md")], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /^check-spec: cannot read /);
});

test("sign-off gate: a delegated approval that quotes the current fingerprint passes the checker", () => {
  const fp = fingerprint(EXAMPLE);
  const line = 'Approved: "approve ' + fp + ' (delegated: \\"Grok bot should be able to approve on my behalf\\", chat, 2026-12-15)" (Grok Bot, delegated)';
  assert.equal(ready(EXAMPLE.replace(/^Approved: .*$/m, line)).ok, true);
});

test("approval definition: the one definition in create-bot-from-spec keeps the delegated-approval rules", () => {
  const def = readFileSync(join(root, "skills/create-bot-from-spec/SKILL.md"), "utf8");
  assert.match(def, /one definition of approval/);
  assert.match(def, /Also counts: approval from a \*\*delegate\*\*/);
  assert.match(def, /in the owner's own words/);
  assert.match(def, /revocation applies at once/);
  assert.match(def, /self-approval fails closed/);
  assert.match(def, /without a recorded owner delegation/);
  assert.match(def, /run summary or PR/);
});

// --- check commands that cannot run (v1.12.0) ---
const allChecks = (text, cmd) => text.replace(/^(\s+check: )`[^`]+`/gm, (_, p) => p + "`" + cmd + "`");
const runRoot = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "kata-run-"));
  for (const f of ["README.md", "package.json"]) writeFileSync(join(dir, f), readFileSync(join(CONTEXT, f)));
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
  return dir;
};

test("check paths: a check naming a file that is not there is listed, and the right file clears it", () => {
  const dir = runRoot({ "src/maze.test.js": "" });
  const ts = checkSpec(resign(allChecks(EXAMPLE, "npm test -- --run src/maze.test.ts")), { root: dir });
  assert.deepEqual(ts.problems, []);
  assert.deepEqual([...new Set(ts.checks.flatMap((c) => c.missing))], ["src/maze.test.ts"]);
  const js = checkSpec(resign(allChecks(EXAMPLE, "npm test -- --run src/maze.test.js -t \"pellet count\"")), { root: dir });
  assert.deepEqual(js.checks.flatMap((c) => c.missing), []);
  assert.deepEqual(missingPaths("vitest run src/*.test.js maze.test.js src/maze", dir), []);
  assert.deepEqual(missingPaths("vitest run src/*.test.ts tests/", dir), ["src/*.test.ts", "tests/"]);
  assert.deepEqual(missingPaths("node ../outside.mjs", dir), ["../outside.mjs"]);
});

test("--run: every check runs from the root and fails closed on a missing path or a non-zero exit", () => {
  const dir = runRoot({ "ok.mjs": "process.exit(0)", "bad.mjs": "process.exit(3)" });
  const passing = resign(allChecks(EXAMPLE, "node ok.mjs"));
  let r = cli(passing, "--run", "--root", dir);
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /CHECKS PASS: 5 of 5/);
  r = cli(resign(swap(passing, "`node ok.mjs`", "`node bad.mjs`")), "--run", "--root", dir);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /FAIL .*`node bad.mjs` exit 3/);
  assert.match(r.stdout, /CHECKS FAILED: 1 of 5/);
  r = cli(resign(swap(passing, "`node ok.mjs`", "`node gone.mjs`")), "--run", "--root", dir);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /not run: gone\.mjs not found/);
  r = cli(resign(swap(passing, "`node ok.mjs`", "`nonexistent-kata-cmd`")), "--run", "--root", dir);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /exit 127 \(command not found\)/);
  assert.equal(cli(passing, "--run").status, 2, "--run needs --root");
});

test("check-spec self-call: a check that invokes check-spec fails at READY and under --run", () => {
  assert.ok(invokesCheckSpec("node skills/clarify-spec/scripts/check-spec.mjs --run"));
  const self = resign(allChecks(EXAMPLE, "node check-spec.mjs --run --root . spec.md"));
  fails(ready(self), /must not invoke check-spec/);
  const dir = runRoot({ "ok.mjs": "process.exit(0)" });
  const r = cli(resign(swap(allChecks(EXAMPLE, "node ok.mjs"), "`node ok.mjs`", "`node check-spec.mjs --run . spec.md`")), "--run", "--root", dir);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /not run: check must not invoke check-spec/);
  const blocked = runChecks([{ label: "t", cmd: "node check-spec.mjs --run" }], dir)[0];
  assert.equal(blocked.ok, false);
  assert.match(blocked.result, /self-call hangs/);
});

test("per-check timeout: each check gets its own limit; overrun fails that check only", () => {
  const dir = runRoot({
    "slow.mjs": "setTimeout(() => {}, 60000)",
    "fast.mjs": "process.exit(0)",
  });
  const ran = runChecks(
    [
      { label: "slow", cmd: "node slow.mjs" },
      { label: "fast", cmd: "node fast.mjs" },
    ],
    dir,
    { timeoutMs: 200 },
  );
  assert.equal(ran[0].ok, false);
  assert.match(ran[0].result, /timed out/);
  assert.equal(ran[1].ok, true);
  const slowOnly = runRoot({ "slow.mjs": "setTimeout(() => {}, 60000)" });
  const t0 = Date.now();
  const r = cli(resign(allChecks(EXAMPLE, "node slow.mjs")), "--run", "--root", slowOnly, "--timeout", "1");
  assert.ok(Date.now() - t0 < 15000, "should not wait for all checks serially at one global cap");
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /timed out/);
  assert.equal(DEFAULT_CHECK_TIMEOUT_MS, 120_000);
});

test("existence-only: a requirement whose check only tests that a path exists fails; behaviour plus a path test passes", () => {
  const hdr = '  check: `npm test -- invoices-export.test.ts -t "header row"`';
  fails(ready(resign(swap(EXAMPLE, hdr, "  check: `test -f README.md`"))), /Requirement "The header row.*only tests that a path exists/);
  fails(ready(resign(swap(EXAMPLE, hdr, "  check: `test -d src && [ -f README.md ]`"))), /only tests that a path exists/);
  assert.equal(existenceOnly("npm run build && test -f dist/index.html"), false);
  assert.equal(existenceOnly("ls dist"), true);
  const keep = "  check: `npm test -- invoices-list.test.ts`\n";
  assert.deepEqual(ready(resign(swap(EXAMPLE, keep, "  check: `test ! -f vendor.lock`\n"))).problems, []);
});

test("--run logs each failed check and a summary row to .kata/run-log.jsonl", () => {
  const dir = mkdtempSync(join(tmpdir(), "kata-run-"));
  mkdirSync(join(dir, ".kata"));
  const ran = runChecks([{ label: "a", cmd: "exit 3" }, { label: "b", cmd: "true" }], dir);
  assert.equal(logFailures(dir, ran, new Date(), "s.md"), 1);
  logFailures(dir, [{ cmd: "true", ok: true }], new Date(), "s.md");
  const rows = readFileSync(join(dir, ".kata/run-log.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(rows.map((r) => [r.cmd, r.exit, r.source]), [["exit 3", 3, "check-spec"], ["check-spec --run s.md", 1, "check-spec"], ["check-spec --run s.md", 0, "check-spec"]]);
  assert.equal(logFailures(mkdtempSync(join(tmpdir(), "kata-run-")), ran), 0, "no .kata/ means nothing is written");
});

test("the documented default timeout matches the script", () => {
  const doc = readFileSync(join(root, "skills/clarify-spec/SKILL.md"), "utf8");
  assert.match(doc, new RegExp("default " + DEFAULT_CHECK_TIMEOUT_MS / 1000 + "\\b"));
});

test("play: none needs a reason, and test affordances need a tag and a check that they are off in production", () => {
  const hdr = '  check: `npm test -- invoices-export.test.ts -t "header row"`';
  fails(ready(resign(swap(EXAMPLE, hdr + "\n  play: input", hdr + "\n  play: maybe"))), /play: takes input, via <affordance>, or none/);
  assert.deepEqual(ready(resign(swap(EXAMPLE, hdr + "\n  play: input", hdr + "\n  play: none — export format only, not on screen"))).problems, []);
  const aff = "### Test affordances\n- ?month=YYYY-MM preselects a month in the test build [derived: README.md:9]\n";
  fails(ready(resign(swap(EXAMPLE, "### Working hypotheses\n", aff + "\n### Working hypotheses\n"))), /Test affordance .*no check: or procedure:/);
  const ok = aff + '  check: `npm test -- invoices-export.test.ts -t "no month param in prod"`\n';
  assert.deepEqual(ready(resign(swap(EXAMPLE, "### Working hypotheses\n", ok + "\n### Working hypotheses\n"))).problems, []);
});

test("play method: every requirement says how it is shown in play; an affordance must be listed under Test affordances", () => {
  const hdr = '  check: `npm test -- invoices-export.test.ts -t "header row"`\n  play: input';
  fails(ready(resign(swap(EXAMPLE, hdr, hdr.replace("\n  play: input", "")))), /Requirement "The header row.*no play: line/);
  const aff = '### Test affordances\n- ?month=YYYY-MM preselects a month in the test build [derived: README.md:9]\n  check: `npm test -- invoices-export.test.ts -t "no month param in prod"`\n';
  const withAff = (text) => swap(text, "### Working hypotheses\n", aff + "\n### Working hypotheses\n");
  assert.deepEqual(ready(resign(withAff(swap(EXAMPLE, hdr, hdr.replace("play: input", "play: via `?month=YYYY-MM`"))))).problems, []);
  fails(ready(resign(withAff(swap(EXAMPLE, hdr, hdr.replace("play: input", "play: via ?year=YYYY"))))), /Requirement "The header row.*affordance \?year=YYYY is not listed under ### Test affordances/);
  fails(ready(resign(swap(EXAMPLE, hdr, hdr.replace("play: input", "play: via ?month=YYYY-MM")))), /affordance \?month=YYYY-MM is not listed/, "no Test affordances section at all");
});
