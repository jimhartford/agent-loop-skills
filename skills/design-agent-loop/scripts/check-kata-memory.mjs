#!/usr/bin/env node
// check-kata-memory.mjs: checks the provenance stamp on a repo's .kata/ memory. Node 18+, no dependencies.
//   node check-kata-memory.mjs [--root <repo>]
// The stamp format is defined in ../memory-layout.md (Provenance on every entry). Each .md file under
// <root>/.kata/ needs a stamp; in run-memory*.md, every "## " entry needs its own. With git, a stamp's
// commit must exist, and a progress*.md file is stale when code outside .kata/ was committed after it.
// Exit 0 when every entry passes, 1 when one does not, 2 on bad usage.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const STAMP = /repo:\s*([\w.-]+\/[\w.-]+)\s*@\s*([0-9a-f]{7,40})\b\s*·\s*source:\s*(\S.*?)\s*·\s*checked:\s*(\d{4}-\d{2}-\d{2})\b/;

const RESULT_CLAIM =
  /(?:^|\s)PASS\b|✅|(?:^[-*]\s+[^:]+:\s*(?:pass|ok|green)\b)|(?:\bgreen:\s*ok\b)|(?:\b\d+\/\d+\s+passing\b)/i;
const EVIDENCE_MARK = /https?:\/\/\S+|\b[0-9a-f]{7,40}\b|[A-Za-z0-9_./-]+\.(?:log|out|txt)\b|actions\/runs\/\d+/i;
const CITES_KATA_MEM = /(?:evidence|proof|per|see)\s*[^.\n]*(?:\.kata\/(?:progress|run-memory)|run-memory\.md|progress\.md)/i;

// Unlinked pass/fail claims: progress and run memory only (memory-layout.md); not specs/ or verification-path copies.
export function evidenceScope(relPath) {
  if (/^specs\//.test(relPath) || /verification-path/i.test(relPath)) return false;
  const base = relPath.split("/").pop();
  return /^progress/.test(base) || /^run-memory/.test(base);
}

export function isResultClaimLine(line) {
  if (/^\s*#/.test(line)) return false;
  return RESULT_CLAIM.test(line);
}

export function evidenceProblems(where, text, { root, hasGit } = {}) {
  const problems = [];
  for (const line of text.split("\n")) {
    if (!isResultClaimLine(line)) continue;
    if (/anti-green|passing suite|CHECKS PASS|pass pre-fix|fingerprint|must pass|may pass|cannot pass|green check|green-check/i.test(line)) continue;
    if (EVIDENCE_MARK.test(line) || STAMP.test(line)) continue;
    problems.push(where + ": result claim without evidence link, SHA, or output file: " + line.trim().slice(0, 80));
  }
  if (hasGit && root && CITES_KATA_MEM.test(text)) {
    const ignored =
      git(root, "check-ignore", "-q", ".kata/progress.md").status === 0 ||
      (existsSync(join(root, ".kata/run-memory.md")) && git(root, "check-ignore", "-q", ".kata/run-memory.md").status === 0);
    const porcelain = git(root, "status", "--porcelain", "--", ".kata/progress.md", ".kata/run-memory.md").stdout.trim();
    if (ignored || porcelain) {
      problems.push(where + ": cites .kata progress/run-memory as evidence but it is gitignored or uncommitted");
    }
  }
  return problems;
}

function mdFiles(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...mdFiles(p));
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

const git = (root, ...args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });

// Entries of one file: the whole file, or each "## " section of a run-memory file.
function entries(name, text) {
  if (!/^run-memory/.test(name)) return [{ label: "", text }];
  const parts = text.split(/^(?=## )/m).filter((p) => p.startsWith("## "));
  return parts.map((p) => ({ label: ' "' + p.split("\n")[0].slice(3, 60).trim() + '"', text: p }));
}

export function checkMemory(root) {
  const problems = [];
  const dir = join(root, ".kata");
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return { ok: false, problems: ["no .kata/ folder under " + root], checked: 0 };
  const hasGit = git(root, "rev-parse", "--is-inside-work-tree").stdout.trim() === "true";
  let checked = 0;
  for (const file of mdFiles(dir).sort()) {
    const name = relative(dir, file).split("\\").join("/");
    const list = entries(name.split("/").pop(), readFileSync(file, "utf8"));
    if (!list.length) problems.push(".kata/" + name + ": no entries (each starts with ## and carries a stamp)");
    for (const e of list) {
      checked++;
      const where = ".kata/" + name + e.label;
      const m = STAMP.exec(e.text);
      if (!m) {
        problems.push(where + ": no stamp (want: repo: owner/name @ <commit> · source: <where> · checked: YYYY-MM-DD; see memory-layout.md)");
        continue;
      }
      const sha = m[2];
      if (!hasGit) continue;
      if (git(root, "cat-file", "-e", sha + "^{commit}").status !== 0) {
        problems.push(where + ": stamp commit " + sha + " is not in this repo");
        continue;
      }
      if (/^progress/.test(name.split("/").pop())) {
        const since = git(root, "log", "--format=%h", sha + "..HEAD", "--", ".", ":(exclude).kata").stdout.trim();
        if (since) problems.push(".kata/" + name + ": stale; " + since.split("\n").length + " code commit(s) since " + sha + " (update it and its stamp after every check)");
      }
      if (evidenceScope(name)) problems.push(...evidenceProblems(where, e.text, { root, hasGit }));
    }
  }
  return { ok: problems.length === 0, problems, checked };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--root");
  const root = i >= 0 ? args[i + 1] : git(process.cwd(), "rev-parse", "--show-toplevel").stdout.trim() || process.cwd();
  if ((i >= 0 && !root) || args.length !== (i >= 0 ? 2 : 0)) {
    console.error("usage: check-kata-memory.mjs [--root <repo>]");
    process.exit(2);
  }
  const r = checkMemory(resolve(root));
  for (const p of r.problems) console.log("- " + p);
  console.log(r.ok ? "MEMORY OK (" + r.checked + " entries)" : "MEMORY NOT OK: " + r.problems.length + " problem(s)");
  process.exit(r.ok ? 0 : 1);
}
