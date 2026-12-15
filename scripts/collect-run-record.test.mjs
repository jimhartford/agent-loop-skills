// node --test scripts/collect-run-record.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { collectRunRecord, execLogged, reflogAfter } from "../skills/design-agent-loop/scripts/collect-run-record.mjs";

const SCRIPT = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "skills/design-agent-loop/scripts/collect-run-record.mjs");
const git = (dir, ...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-C", dir, ...a], { encoding: "utf8" });

test("collectRunRecord lists revert commits from git and fails soft without gh", () => {
  const dir = mkdtempSync(join(tmpdir(), "kata-record-"));
  git(dir, "init", "-q");
  writeFileSync(join(dir, "a.txt"), "1");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "add");
  writeFileSync(join(dir, "a.txt"), "2");
  git(dir, "commit", "-am", "change");
  git(dir, "revert", "--no-edit", "HEAD");
  const lines = collectRunRecord(dir);
  assert.ok(lines.some((l) => /Revert commit/.test(l)));
  assert.ok(lines.some((l) => /gh not installed|no red CI|skipped CI/i.test(l)));
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /## Mistakes/);
});

test("collectRunRecord lists non-zero exits from .kata/run-log.jsonl", () => {
  const dir = mkdtempSync(join(tmpdir(), "kata-record-"));
  mkdirSync(join(dir, ".kata"), { recursive: true });
  writeFileSync(
    join(dir, ".kata/run-log.jsonl"),
    JSON.stringify({ ts: "2026-12-15T12:00:00Z", cmd: "npm test", exit: 1 }) + "\n" +
      JSON.stringify({ ts: "2026-12-15T12:01:00Z", cmd: "npm run lint", exit: 0 }) + "\n",
  );
  const lines = collectRunRecord(dir);
  assert.ok(lines.some((l) => /Local check failed.*npm test.*exit 1/.test(l)));
  assert.ok(!lines.some((l) => /lint/.test(l)));
});
test("--exec runs the command, logs its exit at once, and passes its exit code through", () => {
  const dir = mkdtempSync(join(tmpdir(), "kata-record-"));
  assert.equal(execLogged(dir, "true"), 0);
  assert.equal(existsSync(join(dir, ".kata/run-log.jsonl")), true, "every run is recorded");
  assert.ok(!collectRunRecord(dir).some((l) => /Local check failed/.test(l)), "a pass is not a mistake");
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--exec", "--", "sh", "-c", "exit 4"], { encoding: "utf8" });
  assert.equal(r.status, 4);
  assert.ok(collectRunRecord(dir).some((l) => /Local check failed: .sh -c exit 4. exit 4/.test(l)));
  assert.equal(spawnSync(process.execPath, [SCRIPT, "--root", dir, "--exec"], { encoding: "utf8" }).status, 2);
});

test("--since keeps later days: run-log rows and reflog entries are compared as times, not same-day text", () => {
  assert.equal(reflogAfter("abc HEAD@{2026-12-16 09:00:00 -0500}: reset: moving to x", "2026-12-15T12:00:00Z"), true);
  assert.equal(reflogAfter("abc HEAD@{2026-12-14 09:00:00 -0500}: reset: moving to x", "2026-12-15T12:00:00Z"), false);
  const dir = mkdtempSync(join(tmpdir(), "kata-record-"));
  mkdirSync(join(dir, ".kata"));
  writeFileSync(join(dir, ".kata/run-log.jsonl"), JSON.stringify({ ts: "2026-12-14T12:00:00Z", cmd: "old", exit: 1 }) + "\n" + JSON.stringify({ ts: "2026-12-16T12:00:00Z", cmd: "new", exit: 1 }) + "\n");
  const lines = collectRunRecord(dir, { since: "2026-12-15T00:00:00Z" });
  assert.ok(lines.some((l) => /new/.test(l)) && !lines.some((l) => /.old./.test(l)));
});
