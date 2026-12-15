#!/usr/bin/env node
// collect-run-record.mjs: markdown bullets from git/gh since a timestamp for run-memory mistakes. Node 18+, no deps.
//   node collect-run-record.mjs [--root <repo>] [--since <iso>]
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const git = (root, ...args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });

export function collectRunRecord(root, { since } = {}) {
  const lines = [];
  const runLog = join(root, ".kata/run-log.jsonl");
  if (existsSync(runLog)) {
    for (const row of readFileSync(runLog, "utf8").split("\n").filter(Boolean)) {
      try {
        const e = JSON.parse(row);
        if (e.exit && e.exit !== 0) lines.push("- Local check failed: `" + (e.cmd || "?") + "` exit " + e.exit + (e.ts ? " @ " + e.ts : ""));
      } catch {
        lines.push("- Local run-log (unparseable): `" + row.slice(0, 120) + "`");
      }
    }
  }

  const hasGit = git(root, "rev-parse", "--is-inside-work-tree").stdout.trim() === "true";
  if (!hasGit) {
    lines.push("- _(git not available; skipped revert / commit history)_");
    return lines;
  }

  const sinceArg = since ? ["--since", since] : [];
  const reverts = git(root, "log", "--oneline", ...sinceArg, "--grep=Revert", "-i").stdout.trim();
  if (reverts) for (const row of reverts.split("\n")) lines.push("- Revert commit: `" + row + "`");

  const allLog = git(root, "log", "--oneline", ...sinceArg).stdout;
  for (const row of allLog.split("\n").filter(Boolean)) {
    if (/revert/i.test(row)) continue;
    const sha = row.split(/\s/)[0];
    const subj = row.slice(sha.length + 1);
    if (/force-push|reset --hard|timeout|hang/i.test(subj)) lines.push("- Notable git event: `" + row + "`");
  }

  const reflog = git(root, "reflog", "--date=iso").stdout;
  for (const row of reflog.split("\n").filter(Boolean)) {
    if (since && !row.includes(since.slice(0, 10))) continue;
    if (/reset:|rebase.*\(forced update\)|push.*forced/i.test(row)) lines.push("- Reflog (force): `" + row.trim() + "`");
  }

  const gh = spawnSync("gh", ["run", "list", "--limit", "20", "--json", "databaseId,conclusion,status,workflowName,headSha,createdAt,url"], {
    cwd: root,
    encoding: "utf8",
  });
  if (gh.error?.code === "ENOENT") {
    lines.push("- _(gh not installed; skipped CI run list)_");
  } else if (gh.status !== 0) {
    lines.push("- _(gh run list failed; skipped CI)_ — " + (gh.stderr || gh.stdout).trim().split("\n")[0]);
  } else {
    let runs = [];
    try {
      runs = JSON.parse(gh.stdout || "[]");
    } catch {
      lines.push("- _(gh output not JSON; skipped CI)_");
    }
    let red = false;
    for (const r of runs) {
      if (since && r.createdAt && r.createdAt < since) continue;
      if (r.conclusion === "failure" || r.conclusion === "cancelled" || (r.status === "completed" && r.conclusion !== "success")) {
        red = true;
        lines.push("- Red CI: " + (r.workflowName || "workflow") + " " + (r.url || r.databaseId) + " @ " + (r.headSha?.slice(0, 7) || "?"));
      }
    }
    if (!red) lines.push("- _(no red CI runs in recent gh list)_");
  }

  if (!lines.length) lines.push("- _(no reverts, force-pushes, or red CI in window)_");
  return lines;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const ri = args.indexOf("--root");
  const si = args.indexOf("--since");
  const root = ri >= 0 ? resolve(args[ri + 1]) : git(process.cwd(), "rev-parse", "--show-toplevel").stdout.trim() || process.cwd();
  const since = si >= 0 ? args[si + 1] : undefined;
  if ((ri >= 0 && !existsSync(root)) || !root) {
    console.error("usage: collect-run-record.mjs [--root <repo>] [--since <iso>]");
    process.exit(2);
  }
  console.log("## Mistakes (from record)\n");
  for (const l of collectRunRecord(root, { since })) console.log(l);
}