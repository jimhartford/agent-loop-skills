#!/usr/bin/env node
// check-kata-memory.mjs: checks the provenance stamp on a repo's .kata/ memory. Node 18+, no dependencies.
//   node check-kata-memory.mjs [--root <repo>] [--acceptance]
// The stamp format is defined in ../memory-layout.md (Provenance on every entry). Each .md file under
// <root>/.kata/ needs a stamp; in run-memory*.md, every "## " entry needs its own. With git, a stamp's
// commit must exist, and a progress*.md file is stale when code outside .kata/ was committed after it.
// Pass/fail claims in progress and run memory must cite evidence that resolves: a URL, a commit in this repo,
// or an output file that exists and is not gitignored. The latest .kata/acceptance/round-<n>.md must check the
// current code and spec and report zero defects; --acceptance also fails when there is no such report.
// Exit 0 when every entry passes, 1 when one does not, 2 on bad usage.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const STAMP = /repo:\s*([\w.-]+\/[\w.-]+)\s*@\s*([0-9a-f]{7,40})\b\s*·\s*source:\s*(\S.*?)\s*·\s*checked:\s*(\d{4}-\d{2}-\d{2})\b/;

const RESULT_CLAIM =
  /(?:^|\s)PASS\b|✅|(?:^[-*]\s+[^:]+:\s*(?:pass|ok|green)\b)|(?:\bgreen:\s*ok\b)|(?:\b\d+\/\d+\s+passing\b)/i;
const URL_MARK = /https?:\/\/\S+|actions\/runs\/\d+/i;
const SHA_MARK = /\b[0-9a-f]{7,40}\b/gi;
const FILE_MARK = /[A-Za-z0-9_./-]+\.(?:log|out|txt)\b/g;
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
    if (URL_MARK.test(line) || STAMP.test(line)) continue;
    const shas = line.match(SHA_MARK) ?? [];
    const files = line.match(FILE_MARK) ?? [];
    if (!shas.length && !files.length) {
      problems.push(where + ": result claim without evidence link, SHA, or output file: " + line.trim().slice(0, 80));
      continue;
    }
    if (!root) continue;
    // The cited evidence has to resolve, or the claim is still self-report.
    const shaOk = shas.some((s) => !hasGit || git(root, "cat-file", "-e", s + "^{commit}").status === 0);
    const fileOk = files.some((f) => existsSync(resolve(root, f)) && !(hasGit && git(root, "check-ignore", "-q", f).status === 0));
    if (!shaOk && !fileOk) problems.push(where + ": cited evidence does not resolve (no such commit, or output file missing or gitignored): " + line.trim().slice(0, 80));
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

// Same fingerprint as ../../clarify-spec/scripts/check-spec.mjs: sha256 of everything above "## Sign-off".
export function specFingerprint(text) {
  const body = text.replace(/\r\n/g, "\n").split(/^## Sign-off\b/m)[0].trimEnd();
  return createHash("sha256").update(body).digest("hex").slice(0, 12);
}

const section = (text, name) => (new RegExp("^## " + name + "\\b[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))", "m").exec(text) ?? [])[1] ?? "";

// Problems with a fresh checker's report (acceptance-check-template.md): current spec, zero defects, verdict.
export function acceptanceProblems(where, text, root) {
  const problems = [];
  const spec = section(text, "Spec");
  const path = /([\w./-]+\.md)\b/.exec(spec)?.[1];
  const fp = /\b([0-9a-f]{12})\b/.exec(spec)?.[1];
  if (!path || !fp) problems.push(where + ": ## Spec needs the spec path and its 12-hex fingerprint");
  else if (root && existsSync(resolve(root, path)) && specFingerprint(readFileSync(resolve(root, path), "utf8")) !== fp) {
    problems.push(where + ": checked spec fingerprint " + fp + " is not the current " + path + "; run a new checker");
  }
  const rows = section(text, "Escaped defects")
    .split("\n")
    .filter((l) => /^\s*\|/.test(l))
    .slice(2)
    .filter((l) => l.split("|").slice(1, -1).some((c) => c.trim() && !/^\.\.\.$|^—$|^-$/.test(c.trim())));
  if (rows.length) problems.push(where + ": " + rows.length + " escaped defect(s) open; fix, rebuild, and run a new fresh checker");
  const verdict = section(text, "Verdict");
  if (!/^\s*- \[x\] No open escaped defects/im.test(verdict) || /^\s*- \[x\] Open escaped defects/im.test(verdict)) {
    problems.push(where + ': ## Verdict does not check "No open escaped defects"');
  }
  return problems;
}

// Entries of one file: the whole file, or each "## " section of a run-memory file.
function entries(name, text) {
  if (!/^run-memory/.test(name)) return [{ label: "", text }];
  const parts = text.split(/^(?=## )/m).filter((p) => p.startsWith("## "));
  return parts.map((p) => ({ label: ' "' + p.split("\n")[0].slice(3, 60).trim() + '"', text: p }));
}

export function checkMemory(root, { acceptance = false } = {}) {
  const problems = [];
  const dir = join(root, ".kata");
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return { ok: false, problems: ["no .kata/ folder under " + root], checked: 0 };
  const hasGit = git(root, "rev-parse", "--is-inside-work-tree").stdout.trim() === "true";
  let checked = 0;
  // Only the newest checker round decides; earlier rounds are history.
  const rounds = mdFiles(dir)
    .map((f) => relative(dir, f).split("\\").join("/"))
    .map((n) => [n, /^acceptance\/round-(\d+)\.md$/.exec(n)?.[1]])
    .filter(([, k]) => k)
    .sort((a, b) => Number(a[1]) - Number(b[1]));
  const latest = rounds.at(-1)?.[0];
  if (acceptance && !latest) problems.push("no .kata/acceptance/round-<n>.md from a fresh-context checker (acceptance-check-template.md)");
  if (latest) problems.push(...acceptanceProblems(".kata/" + latest, readFileSync(join(dir, latest), "utf8"), root));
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
      if (/^progress/.test(name.split("/").pop()) || name === latest) {
        const since = git(root, "log", "--format=%h", sha + "..HEAD", "--", ".", ":(exclude).kata").stdout.trim();
        const fix = name === latest ? "run a new fresh checker on the current build" : "update it and its stamp after every check";
        if (since) problems.push(".kata/" + name + ": stale; " + since.split("\n").length + " code commit(s) since " + sha + " (" + fix + ")");
      }
      if (evidenceScope(name)) problems.push(...evidenceProblems(where, e.text, { root, hasGit }));
    }
  }
  return { ok: problems.length === 0, problems, checked };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const acceptance = args.includes("--acceptance");
  const i = args.indexOf("--root");
  const root = i >= 0 ? args[i + 1] : git(process.cwd(), "rev-parse", "--show-toplevel").stdout.trim() || process.cwd();
  if ((i >= 0 && (!root || root.startsWith("--"))) || args.length !== (i >= 0 ? 2 : 0) + (acceptance ? 1 : 0)) {
    console.error("usage: check-kata-memory.mjs [--root <repo>] [--acceptance]");
    process.exit(2);
  }
  const r = checkMemory(resolve(root), { acceptance });
  for (const p of r.problems) console.log("- " + p);
  console.log(r.ok ? "MEMORY OK (" + r.checked + " entries)" : "MEMORY NOT OK: " + r.problems.length + " problem(s)");
  process.exit(r.ok ? 0 : 1);
}
