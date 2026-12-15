// node --test scripts/ensure-agents-ladder.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, statSync, existsSync, mkdirSync, symlinkSync, utimesSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { sync, expectedBlock, plan, findRepos, OFF_MARKER } from "../skills/design-agent-loop/scripts/ensure-agents-ladder.mjs";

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

// --all-roots: a multi-repo workspace with plain folders, an opted-out repo, and noise.
function workspace() {
  const ws = project();
  const repo = (rel, files = {}) => {
    const dir = join(ws, rel);
    mkdirSync(join(dir, ".git"), { recursive: true });
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
    return dir;
  };
  return { ws, repo };
}
const cli = (args, env = {}) => spawnSync("node", [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, KATA_NO_AGENTS_LADDER: "", ...env } });

test("--all-roots syncs every repo, honors opt-outs, skips non-repos, one line per repo", () => {
  const { ws, repo } = workspace();
  const api = repo("api");
  const web = repo("apps/web");
  const legacy = repo("legacy", { "AGENTS.md": "# Legacy\n\n" + OFF_MARKER + "\n" });
  mkdirSync(join(ws, "notes"));
  writeFileSync(join(ws, "notes", "todo.txt"), "x");

  const dry = cli(["--all-roots", "--check", "--root", ws]);
  assert.equal(dry.status, 1);
  assert.equal(existsSync(join(api, "AGENTS.md")), false);

  const run = cli(["--all-roots", "--root", ws]);
  assert.equal(run.status, 0);
  const lines = run.stdout.trim().split("\n");
  assert.deepEqual(lines.map((l) => l.split(": ")[1]), ["api", "apps/web", "legacy"]);
  assert.match(lines[2], /opts out/);
  assert.ok(agents(api).includes(block));
  assert.ok(agents(web).includes(block));
  assert.equal(agents(legacy), "# Legacy\n\n" + OFF_MARKER + "\n");
  assert.equal(existsSync(join(ws, "notes", "AGENTS.md")), false);
  assert.equal(existsSync(join(ws, "AGENTS.md")), false);

  assert.equal(cli(["--all-roots", "--check", "--root", ws]).status, 0);
  writeFileSync(join(web, "AGENTS.md"), "<!-- kata:ladder:begin sha256=0 -->\nold\n<!-- kata:ladder:end -->\n");
  const stale = cli(["--all-roots", "--check", "--root", ws]);
  assert.equal(stale.status, 1);
  assert.match(stale.stdout, /apps\/web: dry run, would update/);
});

test("--all-roots includes the base repo and skips node_modules, dot-folders, submodules, outside links, and deep repos", () => {
  const { ws, repo } = workspace();
  mkdirSync(join(ws, ".git"));
  repo("svc");
  repo("node_modules/pkg");
  repo(".cache/tool");
  repo("a/b/c/deep");
  mkdirSync(join(ws, "vendor/sub"), { recursive: true });
  writeFileSync(join(ws, "vendor/sub/.git"), "gitdir: ../../.git/modules/sub\n");
  const outside = project();
  mkdirSync(join(outside, ".git"));
  symlinkSync(outside, join(ws, "linked"));
  const real = (p) => join(realpathSync(ws), p);
  assert.deepEqual(findRepos(ws), [realpathSync(ws), real("svc")]);
  assert.deepEqual(findRepos(ws, { depth: 4 }), [realpathSync(ws), real("a/b/c/deep"), real("svc")]);
  assert.deepEqual(findRepos(ws, { depth: 0 }), [realpathSync(ws)]);
  const run = cli(["--all-roots", "--dry-run", "--root", ws]);
  assert.equal(run.status, 0);
  assert.deepEqual(run.stdout.trim().split("\n").map((l) => l.split(": ")[1]), [".", "svc"]);
  assert.equal(existsSync(join(ws, "AGENTS.md")), false);
});

test("--all-roots writes nothing when KATA_NO_AGENTS_LADDER is set", () => {
  const { ws, repo } = workspace();
  const api = repo("api");
  const run = cli(["--all-roots", "--root", ws], { KATA_NO_AGENTS_LADDER: "1" });
  assert.equal(run.status, 0);
  assert.equal(existsSync(join(api, "AGENTS.md")), false);
});
