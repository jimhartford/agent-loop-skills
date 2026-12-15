#!/usr/bin/env node
// Keeps the kata engineering ladder in a project's root AGENTS.md, idempotently.
//   node ensure-agents-ladder.mjs [--root <dir>] [--check] [--dry-run]
//     (without --root: the git repo containing the cwd; refuses outside a git repo)
//   node ensure-agents-ladder.mjs --all-roots [--root <dir>] [--depth <n>] [--check] [--dry-run]
//     (every git repo under <dir> or the cwd, including <dir> itself; one line per repo)
//   node ensure-agents-ladder.mjs --hook=claude|cursor   (session-start hooks; never fails;
//     only refresh an existing block, never create AGENTS.md or add a block)
// No AGENTS.md: create it. No block: append one. Stale block: replace only between the
// markers. Current block, "<!-- kata:ladder:off -->", or ladder text already present
// without markers: no write. Dependency-free; rules also in ../agents-ladder-sync.md.

import { readFileSync, writeFileSync, existsSync, lstatSync, realpathSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname, join, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const LADDER_FILE = resolve(here, "..", "engineering-ladder.md");
export const OFF_MARKER = "<!-- kata:ladder:off -->";
const BLOCK_RE = /<!-- kata:ladder:begin[^>]*-->[\s\S]*?<!-- kata:ladder:end -->/;
const BEGIN_RE = /<!-- kata:ladder:begin[^>]*-->/;
const NEW_FILE_HEADER = "# AGENTS.md\n\nInstructions for coding agents working in this project.\n\n";

// Expected block, LF line endings. The hash covers the content only, so a kata
// release that leaves the ladder unchanged causes no rewrite.
export function expectedBlock(ladderText = readFileSync(LADDER_FILE, "utf8")) {
  const body = ladderText.replace(/\r\n/g, "\n").trim().replace(/^# /, "## ");
  const sha = createHash("sha256").update(body).digest("hex").slice(0, 12);
  return [
    "<!-- kata:ladder:begin sha256=" + sha + " -->",
    "<!-- Managed by kata (github.com/jimhartford/kata). Text between these markers is replaced on sync; to opt out, add a kata:ladder:off comment. -->",
    "",
    body,
    "<!-- kata:ladder:end -->",
  ].join("\n");
}

// Ladder pasted by hand (or kata's own generated AGENTS.md): leave it alone.
const hasUnmarkedLadder = (text) =>
  text.includes("| Level | Layer | What it adds |") && text.includes("Design from the middle");

// Pure decision: returns { action, next? }. action is one of
// create | append | update | current | off | unmarked | malformed.
export function plan(existing, block = expectedBlock()) {
  if (existing === null) return { action: "create", next: NEW_FILE_HEADER + block + "\n" };
  const crlf = existing.includes("\r\n");
  const text = existing.replace(/\r\n/g, "\n");
  const out = (s) => (crlf ? s.replace(/\n/g, "\r\n") : s);
  if (text.includes(OFF_MARKER)) return { action: "off" };
  const found = text.match(BLOCK_RE);
  if (found) {
    if (found[0] === block) return { action: "current" };
    return { action: "update", next: out(text.replace(BLOCK_RE, () => block)) };
  }
  if (BEGIN_RE.test(text)) return { action: "malformed" };
  if (hasUnmarkedLadder(text)) return { action: "unmarked" };
  const sep = text === "" ? "" : text.endsWith("\n\n") ? "" : text.endsWith("\n") ? "\n" : "\n\n";
  return { action: "append", next: out(text + sep + block + "\n") };
}

const CHANGES = new Set(["create", "append", "update"]);

// Resolve <root>/AGENTS.md without leaving the root through a symlink.
function target(root) {
  let realRoot;
  try { realRoot = realpathSync(root); } catch { return { error: "folder not found: " + root }; }
  const path = join(realRoot, "AGENTS.md");
  if (!existsSync(path)) {
    try {
      lstatSync(path); // dangling symlink
      return { error: "AGENTS.md is a broken symlink" };
    } catch {
      return { path, existing: null };
    }
  }
  const real = realpathSync(path);
  const rel = relative(realRoot, real);
  if (rel.startsWith("..") || isAbsolute(rel)) return { error: "AGENTS.md links outside the project root" };
  if (!lstatSync(real).isFile()) return { error: "AGENTS.md is not a file" };
  return { path: real, existing: readFileSync(real, "utf8") };
}

// refreshOnly (session hooks): write only to replace an existing stale block.
export function sync(root, { write = true, refreshOnly = false } = {}) {
  const t = target(root);
  if (t.error) return { action: "skipped", reason: t.error };
  const p = plan(t.existing);
  const changed = refreshOnly ? p.action === "update" : CHANGES.has(p.action);
  if (write && changed) {
    try { writeFileSync(t.path, p.next); } catch (e) { return { action: "skipped", reason: "cannot write " + t.path + " (" + (e.code || e.message) + ")" }; }
  }
  return { action: p.action, path: t.path, changed };
}

// The git repo containing dir (nearest folder with .git), or null.
export function gitRoot(dir) {
  for (let d = resolve(dir); ; d = dirname(d)) {
    if (existsSync(join(d, ".git"))) return d;
    if (dirname(d) === d) return null;
  }
}

// Git repos under base for --all-roots: base itself if it is a repo, plus repos up to
// `depth` levels below it. Skips node_modules, dot-folders, anything that resolves
// outside base, and does not descend into a repo it found. Below a repo root, a
// folder whose .git is a file (a submodule checkout) belongs to the outer repo.
export function findRepos(base, { depth = 2 } = {}) {
  const realBase = realpathSync(base);
  const repos = [];
  const seen = new Set();
  const isRepo = (dir) => existsSync(join(dir, ".git"));
  const add = (dir) => { if (!seen.has(dir)) { seen.add(dir); repos.push(dir); } };
  if (isRepo(realBase)) add(realBase);
  const walk = (dir, level, insideRepo) => {
    if (level > depth) return;
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      if (!e.isDirectory() && !e.isSymbolicLink()) continue;
      let real;
      try { real = realpathSync(join(dir, e.name)); } catch { continue; }
      const rel = relative(realBase, real);
      if (!rel || rel.startsWith("..") || isAbsolute(rel)) continue;
      try { if (!statSync(real).isDirectory()) continue; } catch { continue; }
      if (isRepo(real)) {
        if (insideRepo && lstatSync(join(real, ".git")).isFile()) continue;
        add(real);
        continue;
      }
      walk(real, level + 1, insideRepo);
    }
  };
  walk(realBase, 1, isRepo(realBase));
  return repos;
}

const optedOutEverywhere = () => /^(1|true|off)$/i.test(process.env.KATA_NO_AGENTS_LADDER || "");

const MESSAGES = {
  create: "created AGENTS.md with the kata ladder",
  append: "added the kata ladder block to AGENTS.md",
  update: "updated the kata ladder block in AGENTS.md",
  current: "AGENTS.md ladder block is current",
  off: "AGENTS.md opts out (kata:ladder:off)",
  unmarked: "AGENTS.md already has the ladder without markers; left as is",
  malformed: "AGENTS.md has a kata:ladder:begin marker without an end marker; fix it by hand",
};

function hookRoots(kind) {
  let input = {};
  try {
    if (!process.stdin.isTTY) input = JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {}
  if (kind === "cursor") return [].concat(input.workspace_roots || []);
  return [process.env.CLAUDE_PROJECT_DIR || process.env.GEMINI_PROJECT_DIR || input.cwd].filter(Boolean);
}

function runHook(kind) {
  if (optedOutEverywhere()) return;
  const notes = [];
  for (const root of hookRoots(kind)) {
    try {
      // Only project roots under git; never a home folder or scratch dir.
      if (!existsSync(join(root, ".git"))) continue;
      const r = sync(root, { refreshOnly: true });
      if (r.changed) notes.push("kata: " + MESSAGES[r.action] + " (" + r.path + "). Opt out with <!-- kata:ladder:off --> in that file.");
    } catch {}
  }
  if (!notes.length) return;
  const text = notes.join("\n");
  const json = kind === "cursor"
    ? { additional_context: text }
    : { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: text } };
  process.stdout.write(JSON.stringify(json) + "\n");
}

// One repo: returns { line, code } for the CLI. code 1 = --check found work, or a problem.
function report(root, { check, dry, label = "" }) {
  const prefix = "kata ladder: " + (label ? label + ": " : "");
  const r = sync(root, { write: !dry });
  if (r.action === "skipped") return { line: prefix + "skipped, " + r.reason, code: check ? 1 : 0, error: true };
  const msg = dry && r.changed ? "dry run, would " + r.action + " the ladder block in " + r.path : MESSAGES[r.action];
  return { line: prefix + msg, code: r.action === "malformed" || (check && r.changed) ? 1 : 0 };
}

function main(argv) {
  const hook = argv.find((a) => a.startsWith("--hook"));
  if (hook) {
    try { runHook(hook.split("=")[1] || "claude"); } catch {}
    return 0;
  }
  // A flag given without a value returns "".
  const opt = (name) => {
    const i = argv.indexOf(name);
    if (i < 0) return undefined;
    const v = argv[i + 1];
    return v === undefined || v.startsWith("--") ? "" : v;
  };
  const rootArg = opt("--root");
  if (rootArg === "") {
    console.error("kata ladder: --root needs a folder");
    return 1;
  }
  const check = argv.includes("--check");
  const dry = check || argv.includes("--dry-run");
  if (optedOutEverywhere()) {
    console.log("kata ladder: KATA_NO_AGENTS_LADDER is set; nothing written");
    return 0;
  }
  const allRoots = argv.includes("--all-roots");
  let root = resolve(rootArg ?? process.cwd());
  if (!existsSync(root)) {
    console.error("kata ladder: folder not found: " + root);
    return 1;
  }
  if (!allRoots) {
    if (rootArg === undefined) {
      const repo = gitRoot(root);
      if (!repo) {
        console.error("kata ladder: " + root + " is not inside a git repository; run it from your project or pass --root <dir>");
        return 1;
      }
      root = repo;
    }
    const r = report(root, { check, dry });
    (r.error ? console.error : console.log)(r.line);
    return r.code;
  }
  const depthArg = opt("--depth");
  const depth = depthArg === "" ? NaN : Number(depthArg ?? 2);
  if (!Number.isInteger(depth) || depth < 0) {
    console.error("kata ladder: --depth must be a whole number");
    return 1;
  }
  const repos = findRepos(root, { depth });
  if (!repos.length) {
    console.log("kata ladder: no git repositories under " + root + " (depth " + depth + ")");
    return 0;
  }
  const base = realpathSync(root);
  let code = 0;
  for (const repo of repos) {
    const r = report(repo, { check, dry, label: relative(base, repo) || "." });
    (r.error ? console.error : console.log)(r.line);
    code = Math.max(code, r.code);
  }
  return code;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
