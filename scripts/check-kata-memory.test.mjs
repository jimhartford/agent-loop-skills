// node --test scripts/check-kata-memory.test.mjs
// Tests the .kata memory stamp checker against throwaway repos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { checkMemory, evidenceProblems, specFingerprint } from "../skills/design-agent-loop/scripts/check-kata-memory.mjs";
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

const report = (sha, spec, fp, { defects = [], verdict = "- [x] No open escaped defects → run may complete\n- [ ] Open escaped defects → not done" } = {}) =>
  "# Acceptance round\n" + stamp(sha) + "\n\n## Artifact\n" + sha + "\n\n## Spec\n" + spec + " fingerprint " + fp + "\n\n## Escaped defects\n" +
  "| What failed | Spec | Check | Evidence |\n| --- | --- | --- | --- |\n" + defects.map((d) => "| " + d + " | unspecified | e2e | shot.png |\n").join("") +
  "\n## Verdict\n" + verdict + "\n";

test("acceptance: --acceptance needs a report; the newest round must be clean, current, and on the signed spec", () => {
  const { dir, sha } = repo();
  const specText = "# Spec\n" + stamp(sha) + "\nbody\n\n## Sign-off\nFingerprint: x\n";
  commit(dir, ".kata/specs/app.md", specText);
  const fp = specFingerprint(specText);
  assert.equal(fp, specFp(specText), "same fingerprint as check-spec");
  fails(checkMemory(dir, { acceptance: true }), /no \.kata\/acceptance\/round-<n>\.md/);
  assert.deepEqual(checkMemory(dir).problems, [], "without the flag a missing report is fine");

  put(dir, ".kata/acceptance/round-1.md", report(sha, ".kata/specs/app.md", fp, { defects: ["hero stuck in wall"] }));
  fails(checkMemory(dir), /round-1\.md: 1 escaped defect\(s\) open/);
  put(dir, ".kata/acceptance/round-2.md", report(sha, ".kata/specs/app.md", fp));
  assert.deepEqual(checkMemory(dir, { acceptance: true }).problems, [], "only the newest round decides");

  put(dir, ".kata/acceptance/round-2.md", report(sha, ".kata/specs/app.md", "000000000000"));
  fails(checkMemory(dir), /fingerprint 000000000000 is not the current/);
  put(dir, ".kata/acceptance/round-2.md", report(sha, ".kata/specs/app.md", fp, { verdict: "- [ ] No open escaped defects\n- [x] Open escaped defects" }));
  fails(checkMemory(dir), /Verdict does not check/);

  put(dir, ".kata/acceptance/round-2.md", report(sha, ".kata/specs/app.md", fp));
  commit(dir, "src/app.js", "fix after the checker ran");
  fails(checkMemory(dir), /round-2\.md: stale; 1 code commit\(s\).*new fresh checker/);
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--acceptance"], { encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout);
});
