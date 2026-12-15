// node --test scripts/ensure-agents-ladder.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, statSync, existsSync, mkdirSync, symlinkSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { sync, expectedBlock, plan, OFF_MARKER } from "../skills/design-agent-loop/scripts/ensure-agents-ladder.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(root, "skills/design-agent-loop/scripts/ensure-agents-ladder.mjs");
const project = (files = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "kata-ladder-"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
};
const agents = (dir) => readFileSync(join(dir, "AGENTS.md"), "utf8");
const block = expectedBlock();

// Second run is a no-op: same bytes, and the file is not rewritten (mtime kept).
function assertIdempotent(dir) {
  const before = agents(dir);
  const past = new Date(Math.floor(Date.now() / 1000) * 1000 - 60_000);
  utimesSync(join(dir, "AGENTS.md"), past, past);
  const stamped = statSync(join(dir, "AGENTS.md")).mtimeMs;
  assert.equal(sync(dir).changed, false);
  assert.equal(agents(dir), before);
  assert.equal(statSync(join(dir, "AGENTS.md")).mtimeMs, stamped);
}

test("missing AGENTS.md is created with the block", () => {
  const dir = project();
  assert.equal(sync(dir).action, "create");
  assert.ok(agents(dir).startsWith("# AGENTS.md\n"));
  assert.ok(agents(dir).includes(block));
  assertIdempotent(dir);
});

test("existing file without the block gets it appended, other content untouched", () => {
  const user = "# My project\n\nUse pnpm.\n";
  const dir = project({ "AGENTS.md": user });
  assert.equal(sync(dir).action, "append");
  assert.ok(agents(dir).startsWith(user));
  assert.ok(agents(dir).endsWith(block + "\n"));
  assertIdempotent(dir);
});

test("stale block is replaced only between the markers", () => {
  const head = "# Mine\n\nTop notes.\n\n";
  const tail = "\n\n## After\n\nKeep me.\n";
  const dir = project({ "AGENTS.md": head + "<!-- kata:ladder:begin sha256=000000000000 -->\nold ladder\n<!-- kata:ladder:end -->" + tail });
  assert.equal(sync(dir).action, "update");
  assert.equal(agents(dir), head + block + tail);
  assertIdempotent(dir);
});

test("current block is a no-op", () => {
  const dir = project({ "AGENTS.md": "# Mine\n\n" + block + "\n" });
  assert.equal(sync(dir).action, "current");
  assertIdempotent(dir);
});

test("opt-out marker and unmarked ladder are left alone", () => {
  const off = project({ "AGENTS.md": "# Mine\n" + OFF_MARKER + "\n" });
  assert.equal(sync(off).action, "off");
  assert.equal(agents(off), "# Mine\n" + OFF_MARKER + "\n");
  // kata's own generated AGENTS.md carries the ladder without markers.
  assert.equal(plan(readFileSync(join(root, "AGENTS.md"), "utf8")).action, "unmarked");
});

test("CRLF files stay CRLF", () => {
  const dir = project({ "AGENTS.md": "# Mine\r\n\r\nUse pnpm.\r\n" });
  sync(dir);
  assert.ok(!/[^\r]\n/.test(agents(dir)));
  assertIdempotent(dir);
});

test("a symlink out of the project root is never written", () => {
  const outside = project({ "AGENTS.md": "# Elsewhere\n" });
  const dir = project();
  symlinkSync(join(outside, "AGENTS.md"), join(dir, "AGENTS.md"));
  assert.equal(sync(dir).action, "skipped");
  assert.equal(agents(outside), "# Elsewhere\n");
});

test("--check exits 1 when a write is due and writes nothing", () => {
  const dir = project();
  assert.throws(() => execFileSync("node", [SCRIPT, "--check", "--root", dir], { stdio: "pipe" }));
  assert.equal(existsSync(join(dir, "AGENTS.md")), false);
  execFileSync("node", [SCRIPT, "--root", dir], { stdio: "pipe" });
  execFileSync("node", [SCRIPT, "--check", "--root", dir], { stdio: "pipe" });
});

test("hooks write only in a git root, stay quiet otherwise, and never fail", () => {
  const plain = project();
  const run = (dir, kind, input = "{}") =>
    execFileSync("node", [SCRIPT, "--hook=" + kind], { input, env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, encoding: "utf8" });
  assert.equal(run(plain, "claude"), "");
  assert.equal(existsSync(join(plain, "AGENTS.md")), false);
  const repo = project();
  mkdirSync(join(repo, ".git"));
  assert.match(JSON.parse(run(repo, "claude")).hookSpecificOutput.additionalContext, /kata: created/);
  assert.equal(run(repo, "claude"), "");
  const cur = project();
  mkdirSync(join(cur, ".git"));
  const out = JSON.parse(run("/nonexistent", "cursor", JSON.stringify({ workspace_roots: [cur] })));
  assert.match(out.additional_context, /kata: created/);
  assert.equal(run("/nonexistent", "claude", "not json"), "");
});

test("hook configs point at the shipped script", () => {
  const rel = "skills/design-agent-loop/scripts/ensure-agents-ladder.mjs";
  const claude = JSON.parse(readFileSync(join(root, "hooks/hooks.json"), "utf8"));
  assert.ok(claude.hooks.SessionStart[0].hooks[0].command.includes("/" + rel));
  const cursorManifest = JSON.parse(readFileSync(join(root, ".cursor-plugin/plugin.json"), "utf8"));
  const cursor = JSON.parse(readFileSync(join(root, cursorManifest.hooks), "utf8"));
  assert.ok(cursor.hooks.sessionStart[0].command.includes("./" + rel));
  assert.ok(existsSync(join(root, rel)));
});
