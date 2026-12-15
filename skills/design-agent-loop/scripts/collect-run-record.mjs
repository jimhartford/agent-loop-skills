#!/usr/bin/env node
// collect-run-record.mjs: markdown bullets from the run log, git, and gh since a timestamp, for run-memory mistakes. Node 18+, no deps.
//   node collect-run-record.mjs [--root <repo>] [--since <iso>]
//   node collect-run-record.mjs [--root <repo>] --exec -- <command> [args...]
// --exec runs the command, appends its exit to <repo>/.kata/run-log.jsonl at once, and exits with its code.
import { existsSync, readFileSync, mkdirSync, appendFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const git = (root, ...args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });

export function appendRunLog(root, entry, now = new Date()) {
  mkdirSync(join(root, ".kata"), { recursive: true });
  appendFileSync(join(root, ".kata/run-log.jsonl"), JSON.stringify({ ts: now.toISOString(), ...entry }) + "\n");
}

// Runs cmd from root and logs it (exit code, signal, or spawn error) before returning its exit code;
// the committed log is the run's command record, and collectRunRecord lists only the failures.
export function execLogged(root, cmd, args = []) {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit" });
  const exit = r.error ? (r.error.code === "ENOENT" ? 127 : 1) : r.status ?? 1;
  appendRunLog(root, { cmd: [cmd, ...args].join(" "), exit: r.signal ? r.signal : exit });
  return exit;
}

// Reflog lines look like "abc1234 HEAD@{2026-12-15 13:00:00 -0500}: reset: moving to ...".
export function reflogAfter(row, since) {
  if (!since) return true;
  const m = /@\{(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})\}/.exec(row);
  if (!m) return true;
  return new Date(m[1] + "T" + m[2] + m[3] + ":" + m[4]) >= new Date(since);
}

const RED = new Set(["failure", "cancelled", "timed_out", "startup_failure", "action_required"]);

export function collectRunRecord(root, { since } = {}) {
  const lines = [];
  const runLog = join(root, ".kata/run-log.jsonl");
  if (existsSync(runLog)) {
    for (const row of readFileSync(runLog, "utf8").split("\n").filter(Boolean)) {
      try {
        const e = JSON.parse(row);
        if (since && e.ts && new Date(e.ts) < new Date(since)) continue;
        if (e.exit !== undefined && e.exit !== 0) lines.push("- Local check failed: `" + (e.cmd || "?") + "` exit " + e.exit + (e.ts ? " @ " + e.ts : ""));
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
    if (!reflogAfter(row, since)) continue;
    if (/reset:|rebase.*\(forced update\)|push.*forced/i.test(row)) lines.push("- Reflog (force): `" + row.trim() + "`");
  }

  // This branch's runs only; other branches' red runs are not this run's mistakes.
  const branch = git(root, "branch", "--show-current").stdout.trim();
  const gh = spawnSync(
    "gh",
    ["run", "list", "--limit", "50", ...(branch ? ["--branch", branch] : []), "--json", "databaseId,conclusion,status,workflowName,headSha,createdAt,url"],
    { cwd: root, encoding: "utf8" },
  );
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
      if (since && r.createdAt && new Date(r.createdAt) < new Date(since)) continue;
      if (RED.has(r.conclusion)) {
        red = true;
        lines.push("- Red CI: " + (r.workflowName || "workflow") + " " + (r.url || r.databaseId) + " @ " + (r.headSha?.slice(0, 7) || "?"));
      }
    }
    if (!red) lines.push("- _(no red CI runs" + (branch ? " on " + branch : "") + ")_");
  }

  if (!lines.length) lines.push("- _(no reverts, force-pushes, or red CI in window)_");
  return lines;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const all = process.argv.slice(2);
  const dd = all.indexOf("--");
  const args = dd >= 0 ? all.slice(0, dd) : all;
  const command = dd >= 0 ? all.slice(dd + 1) : [];
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const exec = args.includes("--exec");
  const root = opt("--root") ? resolve(opt("--root")) : git(process.cwd(), "rev-parse", "--show-toplevel").stdout.trim() || process.cwd();
  const since = opt("--since");
  if (!existsSync(root) || (args.includes("--root") && !opt("--root")) || (args.includes("--since") && !since) || exec !== command.length > 0) {
    console.error("usage: collect-run-record.mjs [--root <repo>] [--since <iso>] | [--root <repo>] --exec -- <command> [args...]");
    process.exit(2);
  }
  if (exec) process.exit(execLogged(root, command[0], command.slice(1)));
  console.log("## Mistakes (from record)\n");
  for (const l of collectRunRecord(root, { since })) console.log(l);
}
