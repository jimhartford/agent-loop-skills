// node --test scripts/collect-run-record.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { collectRunRecord } from "../skills/design-agent-loop/scripts/collect-run-record.mjs";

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