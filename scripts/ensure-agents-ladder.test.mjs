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

test("hooks only refresh an existing block: never create AGENTS.md or add a block, and never fail", () => {
  const run = (dir, kind, input = "{}") =>
    execFileSync("node", [SCRIPT, "--hook=" + kind], { input, env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, encoding: "utf8" });
  const stale = "# AGENTS.md\n\n<!-- kata:ladder:begin sha256=000000000000 -->\nold\n<!-- kata:ladder:end -->\n";
  const plain = project({ "AGENTS.md": stale });
  assert.equal(run(plain, "claude"), "");
  assert.equal(agents(plain), stale);
  const empty = project();
  mkdirSync(join(empty, ".git"));
  assert.equal(run(empty, "claude"), "");
  assert.equal(existsSync(join(empty, "AGENTS.md")), false);
  const noBlock = project({ "AGENTS.md": "# Mine\n" });
  mkdirSync(join(noBlock, ".git"));
  assert.equal(run(noBlock, "claude"), "");
  assert.equal(agents(noBlock), "# Mine\n");
  const repo = project({ "AGENTS.md": stale });
  mkdirSync(join(repo, ".git"));
  assert.match(JSON.parse(run(repo, "claude")).hookSpecificOutput.additionalContext, /kata: updated/);
  assert.ok(agents(repo).includes(block));
  assert.equal(run(repo, "claude"), "");
  const cur = project({ "AGENTS.md": stale });
  mkdirSync(join(cur, ".git"));
  const out = JSON.parse(run("/nonexistent", "cursor", JSON.stringify({ workspace_roots: [cur, empty] })));
  assert.match(out.additional_context, /kata: updated/);
  assert.equal(existsSync(join(empty, "AGENTS.md")), false);
  assert.equal(run("/nonexistent", "claude", "not json"), "");
});

test("hook configs point at the shipped script", () => {
  const rel = "skills/design-agent-loop/scripts/ensure-agents-ladder.mjs";
  const claude = JSON.parse(readFileSync(join(root, "hooks/hooks.json"), "utf8"));
  assert.ok(claude.hooks.SessionStart[0].hooks[0].command.includes("/" + rel));
  const cursorManifest = JSON.parse(readFileSync(join(root, ".cursor-plugin/plugin.json"), "utf8"));
  const cursor = JSON.parse(readFileSync(join(root, cursorManifest.hooks), "utf8"));
  assert.ok(cursor.hooks.sessionStart[0].command.includes("${CURSOR_PLUGIN_ROOT}/" + rel));
  assert.ok(existsSync(join(root, rel)));
});

// Run each hook command the way its tool expands it, from an unrelated working directory.
test("hook commands run from any working directory once the tool expands the plugin root", () => {
  const stale = "<!-- kata:ladder:begin sha256=000000000000 -->\nold\n<!-- kata:ladder:end -->\n";
  const claudeCmd = JSON.parse(readFileSync(join(root, "hooks/hooks.json"), "utf8")).hooks.SessionStart[0].hooks[0].command;
  const cursorCmd = JSON.parse(readFileSync(join(root, "hooks/cursor-hooks.json"), "utf8")).hooks.sessionStart[0].command;
  const cases = [
    ["claude", claudeCmd.replace("${CLAUDE_PLUGIN_ROOT}", root).replace("${extensionPath}", ""), (dir) => ({ CLAUDE_PROJECT_DIR: dir }), "{}"],
    ["gemini", claudeCmd.replace("${CLAUDE_PLUGIN_ROOT}", "").replace("${extensionPath}", root), (dir) => ({ GEMINI_PROJECT_DIR: dir }), "{}"],
    ["cursor", cursorCmd.replace("${CURSOR_PLUGIN_ROOT}", root), () => ({}), null],
  ];
  for (const [name, cmd, env, input] of cases) {
    const dir = project({ "AGENTS.md": stale });
    mkdirSync(join(dir, ".git"));
    const elsewhere = project();
    const r = spawnSync("sh", ["-c", cmd], {
      cwd: elsewhere,
      input: input ?? JSON.stringify({ workspace_roots: [dir] }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: "", GEMINI_PROJECT_DIR: "", ...env(dir) },
      encoding: "utf8",
    });
    assert.equal(r.status, 0, name + ": " + r.stderr);
    assert.ok(agents(dir).includes(block), name + " did not refresh the block");
  }
});

test("CLI uses the enclosing git repo, refuses outside one, and reports bad input in one line", () => {
  const repo = project();
  mkdirSync(join(repo, ".git"));
  mkdirSync(join(repo, "sub"));
  const cli = (cwd, ...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" });
  assert.equal(cli(join(repo, "sub")).status, 0);
  assert.ok(existsSync(join(repo, "AGENTS.md")));
  assert.equal(existsSync(join(repo, "sub", "AGENTS.md")), false);
  const plain = project();
  const outside = cli(plain);
  assert.equal(outside.status, 1);
  assert.match(outside.stderr, /not inside a git repository/);
  assert.equal(existsSync(join(plain, "AGENTS.md")), false);
  for (const args of [["--root", join(plain, "missing")], ["--root"], ["--all-roots", "--depth"]]) {
    const r = cli(plain, ...args);
    assert.equal(r.status, 1, args.join(" "));
    assert.equal(r.stderr.trim().split("\n").length, 1, r.stderr);
    assert.match(r.stderr, /^kata ladder: /);
  }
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
