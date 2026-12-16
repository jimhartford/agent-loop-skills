// node --test scripts/check-kata-memory.test.mjs
// Tests the .kata memory stamp checker against throwaway repos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { checkMemory, evidenceProblems, specFingerprint, playableRequirements, isPlayArtifact, testRunnerOutput } from "../skills/design-agent-loop/scripts/check-kata-memory.mjs";
import { fingerprint as specFp } from "../skills/clarify-spec/scripts/check-spec.mjs";

const SCRIPT = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "skills/design-agent-loop/scripts/check-kata-memory.mjs");
const git = (dir, ...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-C", dir, ...a], { encoding: "utf8" });
const put = (dir, name, body) => {
  mkdirSync(dirname(join(dir, name)), { recursive: true });
  writeFileSync(join(dir, name), body);
};
const commit = (dir, name, body) => {
  put(dir, name, body);
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", name);
  return git(dir, "rev-parse", "--short", "HEAD").stdout.trim();
};
const repo = () => {
  const dir = mkdtempSync(join(tmpdir(), "kata-mem-"));
  git(dir, "init", "-q");
  return { dir, sha: commit(dir, "src/app.js", "1") };
};
const stamp = (sha) => "repo: acme/app @ " + sha + " · source: npm test · checked: 2026-12-15";
const fails = (r, pattern) => {
  assert.equal(r.ok, false, "expected failure");
  assert.ok(r.problems.some((p) => pattern.test(p)), "no problem matching " + pattern + " in:\n" + r.problems.join("\n"));
};

test("baseline: stamped progress, spec, and run memory pass, and the CLI says so", () => {
  const { dir, sha } = repo();
  put(dir, ".kata/progress.md", "# Progress: t\n" + stamp(sha) + "\n");
  put(dir, ".kata/specs/app.md", "# Spec: t\n" + stamp(sha) + "\n");
  put(dir, ".kata/run-memory.md", "## Run 1\n- " + stamp(sha) + "\n\n## Run 2\n- " + stamp(sha) + "\n");
  assert.deepEqual(checkMemory(dir).problems, []);
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /MEMORY OK \(4 entries\)/);
});

test("a file or run entry without the stamp fails, and so does a placeholder commit", () => {
  const { dir, sha } = repo();
  put(dir, ".kata/progress.md", "# Progress: t\nrepo: kata-pacman @ (see commit) · source: spec · checked: 2026-12-15\n");
  put(dir, ".kata/run-memory.md", "## Run 1\n- " + stamp(sha) + "\n\n## Run 2\n- Result: green\n");
  const r = checkMemory(dir);
  fails(r, /progress\.md: no stamp/);
  fails(r, /run-memory\.md "Run 2": no stamp/);
  assert.ok(!r.problems.some((p) => /Run 1/.test(p)));
});

test("a stamp commit that is not in the repo fails", () => {
  const { dir } = repo();
  put(dir, ".kata/progress.md", stamp("deadbee") + "\n");
  fails(checkMemory(dir), /stamp commit deadbee is not in this repo/);
});

test("progress is stale once code is committed after its stamp; .kata-only commits don't count", () => {
  const { dir, sha } = repo();
  commit(dir, ".kata/progress.md", stamp(sha) + "\n");
  assert.deepEqual(checkMemory(dir).problems, []);
  commit(dir, "src/app.js", "2");
  fails(checkMemory(dir), /progress\.md: stale; 1 code commit\(s\) since/);
});

test("no .kata folder fails closed; outside git only the stamp shape is checked", () => {
  fails(checkMemory(mkdtempSync(join(tmpdir(), "kata-mem-"))), /no \.kata\/ folder/);
  const dir = mkdtempSync(join(tmpdir(), "kata-mem-"));
  put(dir, ".kata/progress.md", stamp("abc1234") + "\n");
  assert.deepEqual(checkMemory(dir).problems, []);
});

test("a result claim without evidence link, SHA, or output file fails in progress only", () => {
  const { dir, sha } = repo();
  put(dir, ".kata/progress.md", "# Progress\n" + stamp(sha) + "\n- tests: pass\n");
  fails(checkMemory(dir), /result claim without evidence/);
  assert.deepEqual(evidenceProblems("t", "- tests: pass @ abcdef0"), []);
  assert.deepEqual(evidenceProblems("t", "- tests: pass (https://ci/run/1)"), []);
  assert.ok(evidenceProblems("t", "- tests: pass").length);
});

test('specs may say "green check" without an evidence link', () => {
  const { dir, sha } = repo();
  put(dir, ".kata/specs/app.md", "# Spec\n" + stamp(sha) + "\nAcceptance uses the green check template.\n");
  put(dir, ".kata/progress.md", "# Progress\n" + stamp(sha) + "\n");
  assert.deepEqual(checkMemory(dir).problems, []);
});

test("markdown headings with pass/green are not result claims", () => {
  assert.equal(evidenceProblems("t", "## Green means: pass").length, 0);
});

test("citing gitignored progress as evidence fails when the file is ignored or uncommitted", () => {
  const { dir, sha } = repo();
  put(dir, ".gitignore", ".kata/progress.md\n");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "ignore progress");
  put(dir, ".kata/progress.md", "# Progress\n" + stamp(sha) + "\n- Evidence: see .kata/progress.md for proof\n");
  fails(checkMemory(dir), /gitignored or uncommitted/);
});

test("cited evidence must resolve: a real commit or an existing, unignored output file", () => {
  const { dir, sha } = repo();
  put(dir, ".gitignore", "tmp/\n");
  put(dir, "gates/test.out", "ok\n");
  put(dir, "tmp/test.out", "ok\n");
  const prog = (line) => {
    put(dir, ".kata/progress.md", "# Progress\n" + stamp(sha) + "\n" + line + "\n");
    return checkMemory(dir);
  };
  assert.deepEqual(prog("- tests: pass @ " + sha).problems, []);
  assert.deepEqual(prog("- tests: pass (gates/test.out)").problems, []);
  fails(prog("- tests: pass @ 1234567"), /does not resolve/);
  fails(prog("- tests: pass (gates/missing.out)"), /does not resolve/);
  fails(prog("- tests: pass (tmp/test.out)"), /does not resolve/);
});

const report = (sha, spec, fp, { defects = [], criteria, verdict = "- [x] No open escaped defects → run may complete\n- [ ] Open escaped defects → not done" } = {}) =>
  "# Acceptance round\n" + stamp(sha) + "\n\n## Artifact\n" + sha + "\n\n## Spec\n" + spec + " fingerprint " + fp + "\n\n## Criteria\n" +
  "| Criterion | Status | Evidence |\n| --- | --- | --- |\n" + (criteria ?? [["Hero moves on arrow keys", "verified", ".kata/acceptance/evidence/move.png"]]).map((c) => "| " + c.join(" | ") + " |\n").join("") +
  "\n## Escaped defects\n| What failed | Spec | Check | Evidence |\n| --- | --- | --- | --- |\n" + defects.map((d) => "| " + d + " | unspecified | e2e | shot.png |\n").join("") +
  "\n## Verdict\n" + verdict + "\n";

const SPEC = (sha) =>
  "# Spec\n" + stamp(sha) + "\n\n## Acceptance criteria (green-check)\n\n### Requirements\n" +
  "- Hero moves on arrow keys [stated: \"moves\"]\n  check: " + "`" + "npm run e2e" + "`" + "\n" +
  "- Unit tests pass [derived: conversation]\n  check: " + "`" + "npm test" + "`" + "\n  play: none (no user-visible behaviour)\n" +
  "\n### Test affordances\n- ?level=N starts at level N in the test build [derived: conversation]\n  check: " + "`" + "npm run no-affordance" + "`" + "\n" +
  "\n### Must not change\n- x\n\n## Sign-off\nFingerprint: x\n";

// A repo at done: signed spec, committed evidence, progress, and run log; returns the played commit.
const doneRepo = () => {
  const { dir, sha } = repo();
  const specText = SPEC(sha);
  put(dir, ".kata/specs/app.md", specText);
  put(dir, ".kata/acceptance/evidence/move.png", "png");
  put(dir, ".kata/progress.md", "# Progress\n" + stamp(sha) + "\n");
  put(dir, ".kata/run-log.jsonl", JSON.stringify({ cmd: "npm test", exit: 0 }) + "\n");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "kata");
  return { dir, sha, fp: specFingerprint(specText) };
};
const S = ".kata/specs/app.md";

test("acceptance: --acceptance needs a report; the newest round must be clean, current, and on the signed spec", () => {
  const { dir, sha, fp } = doneRepo();
  assert.equal(fp, specFp(SPEC(sha)), "same fingerprint as check-spec");
  fails(checkMemory(dir, { acceptance: true }), /no \.kata\/acceptance\/round-<n>\.md/);
  assert.deepEqual(checkMemory(dir).problems, [], "without the flag a missing report is fine");

  put(dir, ".kata/acceptance/round-1.md", report(sha, S, fp, { defects: ["hero stuck in wall"] }));
  fails(checkMemory(dir), /round-1\.md: 1 escaped defect\(s\) open/);
  put(dir, ".kata/acceptance/round-2.md", report(sha, S, fp));
  assert.deepEqual(checkMemory(dir, { acceptance: true }).problems, [], "only the newest round decides");

  put(dir, ".kata/acceptance/round-2.md", report(sha, S, "000000000000"));
  fails(checkMemory(dir), /fingerprint 000000000000 is not the current/);
  put(dir, ".kata/acceptance/round-2.md", report(sha, ".kata/specs/gone.md", fp));
  fails(checkMemory(dir), /spec \.kata\/specs\/gone\.md does not exist/);
  put(dir, ".kata/acceptance/round-2.md", report(sha, S, fp, { verdict: "- [ ] No open escaped defects\n- [x] Open escaped defects" }));
  fails(checkMemory(dir), /Verdict does not check/);

  put(dir, ".kata/acceptance/round-2.md", report(sha, S, fp));
  commit(dir, "src/app.js", "fix after the checker ran");
  fails(checkMemory(dir), /round-2\.md: stale; 1 code commit\(s\).*new fresh checker/);
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--acceptance"], { encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout);
});

test("acceptance: every playable spec requirement is verified in the newest round with committed evidence", () => {
  const { dir, sha, fp } = doneRepo();
  const with_ = (criteria) => {
    put(dir, ".kata/acceptance/round-1.md", report(sha, S, fp, { criteria }));
    return checkMemory(dir, { acceptance: true });
  };
  fails(with_([]), /criterion "Hero moves on arrow keys" has no row/);
  fails(with_([["Hero moves on arrow keys", "not verified (never reached)", ""]]), /is not verified in this round/);
  fails(with_([["Hero moves on arrow keys", "verified", ""]]), /no evidence file/);
  fails(with_([["Hero moves on arrow keys", "verified", "/opt/cursor/artifacts/move.png"]]), /does not exist under the repo root/);
  put(dir, ".kata/acceptance/evidence/new.png", "png");
  fails(with_([["Hero moves on arrow keys", "verified", ".kata/acceptance/evidence/new.png"]]), /new\.png is not committed/);
  fails(with_([["Hero moves on arrow keys", "verified via ?cheat=1", ".kata/acceptance/evidence/move.png"]]), /affordance \?cheat=1 is not listed/);
  assert.deepEqual(with_([["Hero moves on arrow keys", "verified via ?level=N", ".kata/acceptance/evidence/move.png"]]).problems, []);
  assert.deepEqual(playableRequirements(SPEC(sha)), ["Hero moves on arrow keys"], "play: none in the signed spec exempts a requirement");
});

test("--done: progress and the run log must exist and be committed, not gitignored", () => {
  const { dir } = repo();
  commit(dir, ".gitignore", ".kata/progress*.md\n.kata/run-log.jsonl\n");
  const { sha } = { sha: git(dir, "rev-parse", "--short", "HEAD").stdout.trim() };
  put(dir, ".kata/progress.md", "# Progress\n" + stamp(sha) + "\n");
  fails(checkMemory(dir, { done: true }), /run-log\.jsonl missing at done/);
  put(dir, ".kata/run-log.jsonl", "{}\n");
  fails(checkMemory(dir, { done: true }), /progress\.md is not committed \(it is gitignored/);
  assert.deepEqual(checkMemory(dir).problems, [], "mid-run exits don't need them committed");
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--done"], { encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout);
});

test("a stamp commit missing from a shallow clone says how to fix CI", () => {
  const { dir, sha } = repo();
  commit(dir, "src/app.js", "2");
  commit(dir, ".kata/progress.md", "# Progress\n" + stamp(git(dir, "rev-parse", "--short", "HEAD").stdout.trim()) + "\n- first: " + sha + "\n");
  const shallow = mkdtempSync(join(tmpdir(), "kata-shallow-"));
  spawnSync("git", ["clone", "-q", "--depth", "1", "file://" + dir, shallow]);
  put(shallow, ".kata/specs/a.md", stamp(sha) + "\n");
  fails(checkMemory(shallow), /not in this repo \(this is a shallow clone: .*fetch-depth: 0\)/);
});

test("acceptance: a verified criterion whose only evidence is test-runner output fails; a play artifact passes", () => {
  const { dir, sha, fp } = doneRepo();
  const E = ".kata/acceptance/evidence/";
  for (const f of ["vitest-ghosts.log", "playwright-death-gameover.log", "jest-results.json", "maze.test.out", "junit-report.xml", "metrics.json", "play.webm", "trace.zip"]) put(dir, E + f, "x");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "evidence");
  const with_ = (status, evidence) => {
    put(dir, ".kata/acceptance/round-1.md", report(sha, S, fp, { criteria: [["Hero moves on arrow keys", status, evidence]] }));
    return checkMemory(dir, { acceptance: true });
  };
  for (const f of ["vitest-ghosts.log", "playwright-death-gameover.log", "jest-results.json", "maze.test.out", "junit-report.xml"]) {
    fails(with_("verified", E + f), /verified, but its evidence .* has no play artifact/);
  }
  fails(with_("verified via ?level=N", E + "vitest-ghosts.log"), /has no play artifact/);
  fails(with_("verified", E + "vitest-ghosts.log, " + E + "playwright-death-gameover.log"), /has no play artifact/);
  assert.deepEqual(with_("verified", E + "vitest-ghosts.log, " + E + "move.png").problems, [], "a log plus a screenshot is fine");
  for (const f of ["move.png", "metrics.json", "play.webm", "trace.zip"]) assert.deepEqual(with_("verified via ?level=N", E + f).problems, [], f);
  assert.equal(testRunnerOutput(E + "playwright-report/index.json"), false, "only the file name is matched");
  assert.equal(isPlayArtifact(E + "audio-log.txt"), true);
  assert.equal(isPlayArtifact(E + "vitest-run.log"), false);
});
