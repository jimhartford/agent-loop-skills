#!/usr/bin/env node
// check-spec.mjs: checks a clarify-spec spec file. Node 18+, no dependencies.
//   node check-spec.mjs [--stage questions|ready] [--root <dir>] <spec>
//   node check-spec.mjs --run --root <dir> [--timeout <seconds>] <spec>
//   node check-spec.mjs --fingerprint <spec>
// Exit 0 when the spec passes the stage, 1 when it does not, 2 on bad usage.
import { readFileSync, existsSync, statSync, realpathSync, readdirSync, appendFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const TAG = /\[(stated|derived|answer|delegated|blank)(?::\s*([^\]]*))?\]/g;
const QUESTION = /^(Q\d+)\s+\[([^\]]+)\]\s+(.+?)(?:\s+(?:—|--)\s+not derivable:\s*(.*))?$/i;
const NOT_DETERMINISTIC = /\b(looks? (good|right|ok|fine)|ask (the )?(owner|user|engineer|human)|manual(ly)? (review|check)|eyeball|self-report|agent (says|confirms)|model (judges|decides))\b/i;

const norm = (s) => s.toLowerCase().replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const lf = (text) => text.replace(/\r\n/g, "\n");
const tagsOf = (s) => [...s.matchAll(TAG)].map((m) => ({ kind: m[1], arg: (m[2] ?? "").trim() }));
const untag = (s) => s.replace(TAG, "").trim();
const short = (s) => (s.length > 50 ? s.slice(0, 47) + "..." : s);

// Fingerprint covers everything above "## Sign-off", so recording the sign-off does not change it.
export function fingerprint(text) {
  const body = lf(text).split(/^## Sign-off\b/m)[0].trimEnd();
  return createHash("sha256").update(body).digest("hex").slice(0, 12);
}

function split(lines, marker) {
  const out = {};
  let cur = null;
  for (const line of lines) {
    const h = marker.exec(line);
    if (h) {
      cur = h[1].toLowerCase().replace(/\s*\(.*\)\s*$/, "").trim();
      out[cur] = [];
    } else if (cur) out[cur].push(line);
  }
  return out;
}

function items(lines) {
  const list = [];
  for (const line of lines) {
    if (/^- /.test(line)) list.push({ text: line.slice(2).trim(), extra: [] });
    else if (/^\s+\S/.test(line) && list.length) list.at(-1).extra.push(line.trim());
  }
  return list;
}

// Path p (relative to root) stays inside root, following symlinks once it exists.
function inside(root, p) {
  const within = (a, b) => {
    const rel = relative(a, b);
    return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
  };
  const full = resolve(root, p);
  if (!within(resolve(root), full)) return false;
  return !existsSync(full) || within(realpathSync(root), realpathSync(full));
}

// Problem with a [derived: path:line] cite under root, or null.
function citeProblem(root, cite, src) {
  if (!inside(root, src)) return "derived from " + src + ", which is outside " + root;
  const full = resolve(root, src);
  if (!existsSync(full)) return "derived from " + src + ", which does not exist under " + root;
  const m = /:(\d+)(?:-(\d+))?$/.exec(cite);
  if (!m) return null;
  if (!statSync(full).isFile()) return cite + " cites a line in a folder";
  const lines = readFileSync(full, "utf8").replace(/\r?\n$/, "").split(/\r?\n/).length;
  const a = Number(m[1]);
  const b = Number(m[2] ?? m[1]);
  if (a < 1 || b < a || b > lines) return cite + " is not a line in " + src + " (" + lines + " lines)";
  return null;
}

// Tokens in a check command that name a file, folder, or glob (not flags, quoted text, or URLs).
export function pathTokens(cmd) {
  return cmd
    .replace(/"[^"]*"|'[^']*'/g, " ")
    .split(/\s+|&&|\|\||[;|]/)
    .filter((t) => t && !/^[-$&<>]|[=<>]|^[a-z]+:\/\//i.test(t) && !/^\d+(\.\d+)*$/.test(t))
    .filter((t) => /[/*?]|\.[A-Za-z0-9]{1,6}$/.test(t));
}

function listFiles(root) {
  const out = [];
  const walk = (dir, rel) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === ".git" || out.length > 50000) continue;
      const r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) walk(join(dir, e.name), r);
      else out.push(r);
    }
  };
  walk(root, "");
  return out;
}

const globRe = (g) =>
  new RegExp("^" + g.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*\*\/?/g, "\0").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]").replace(/\0/g, ".*") + "$");

// Path tokens in cmd that match nothing under root. A bare file name matches that name anywhere
// in the tree; a path with a slash matches itself or, as test runners filter, a path it prefixes.
export function missingPaths(cmd, root) {
  let files;
  const all = () => (files ??= listFiles(root));
  return pathTokens(cmd).filter((tok) => {
    if (isAbsolute(tok)) return !existsSync(tok);
    const t = tok.replace(/^\.\//, "").replace(/\/$/, "");
    if (!t || !inside(root, t)) return true;
    if (/[*?]/.test(t)) {
      const re = globRe(t);
      return !all().some((f) => re.test(f) || (!t.includes("/") && re.test(f.split("/").pop())));
    }
    if (existsSync(resolve(root, t))) return false;
    return t.includes("/") ? !all().some((f) => f.startsWith(t)) : !all().some((f) => f === t || f.endsWith("/" + t));
  });
}

export const DEFAULT_CHECK_TIMEOUT_MS = 120_000;

export function invokesCheckSpec(cmd) {
  return /\bcheck-spec(?:\.mjs)?\b/.test(cmd);
}

// A check made only of path-existence tests (test -f, [ -d x ], ls) passes whether or not the behaviour works.
export function existenceOnly(cmd) {
  const parts = cmd.split(/&&|\|\||;/).map((s) => s.trim()).filter(Boolean);
  return parts.length > 0 && parts.every((p) => /^(?:test|\[)\s+(?:!\s+)?-[a-zA-Z]\s+\S+(?:\s+\])?$/.test(p) || /^ls(?:\s|$)/.test(p));
}

// Appends each failed check, then one summary row, to <root>/.kata/run-log.jsonl (when .kata/ exists),
// so the committed run log records every gate run and collect-run-record sees each failure.
export function logFailures(root, ran, now = new Date(), spec = "spec") {
  const dir = join(root, ".kata");
  if (!existsSync(dir)) return 0;
  const failed = ran.filter((c) => !c.ok);
  const row = (o) => appendFileSync(join(dir, "run-log.jsonl"), JSON.stringify({ ts: now.toISOString(), ...o, source: "check-spec" }) + "\n");
  for (const c of failed) row({ cmd: c.cmd, exit: c.exit ?? "fail" });
  row({ cmd: "check-spec --run " + spec, exit: failed.length || !ran.length ? 1 : 0 });
  return failed.length;
}

// Runs each check from root, fail closed: a missing path, non-zero exit, signal, or timeout fails it.
export function runChecks(checks, root, { timeoutMs = DEFAULT_CHECK_TIMEOUT_MS } = {}) {
  return checks.map((c) => {
    if (invokesCheckSpec(c.cmd)) return { ...c, ok: false, exit: "not run", result: "not run: check must not invoke check-spec (self-call hangs)" };
    const missing = missingPaths(c.cmd, root);
    if (missing.length) return { ...c, ok: false, exit: "not run", result: "not run: " + missing.join(", ") + " not found under " + root };
    const perMs = c.timeoutMs ?? timeoutMs;
    const r = spawnSync(c.cmd, { cwd: root, shell: true, encoding: "utf8", timeout: perMs, maxBuffer: 64 * 1024 * 1024 });
    const tail = ((r.stdout ?? "") + (r.stderr ?? "")).trim().split("\n").slice(-3).join(" | ");
    if (r.error) return { ...c, ok: false, exit: r.error.code === "ETIMEDOUT" ? "timeout" : "error", result: (r.error.code === "ETIMEDOUT" ? "timed out" : r.error.message) + (tail ? " — " + tail : "") };
    if (r.status !== 0) return { ...c, ok: false, exit: r.status ?? r.signal, result: (r.signal ? "killed by " + r.signal : "exit " + r.status) + (r.status === 127 ? " (command not found)" : "") + (tail ? " — " + tail : "") };
    return { ...c, ok: true, result: "exit 0" };
  });
}

export function checkSpec(text, { stage = "ready", root } = {}) {
  const problems = [];
  const checks = [];
  const blanks = [];
  const delegated = new Set();
  const S = split(lf(text).split("\n"), /^## (.+?)\s*$/);
  const need = (name) => {
    if (!S[name]) problems.push("missing section: ## " + name);
    return S[name] ?? [];
  };

  const ask = norm(need("ask").map((l) => l.replace(/^>\s?/, "")).join(" "));
  if (S.ask && !ask) problems.push("Ask is empty: paste the owner's words verbatim");

  const sources = items(need("sources checked")).map((i) => untag(i.text).replace(/`/g, ""));
  if (S["sources checked"] && !sources.length) problems.push("Sources checked is empty: gather context before asking");
  const files = [];
  if (root) {
    for (const s of sources) {
      if (s === "conversation") continue;
      const p = join(root, s);
      if (!inside(root, s)) problems.push("Sources checked: " + s + " is outside " + root);
      else if (!existsSync(p)) problems.push("Sources checked: " + s + " not found under " + root);
      else if (statSync(p).isFile()) files.push([s, readFileSync(p, "utf8").split(/\r?\n/)]);
    }
  }

  const questions = new Map();
  const seenFields = new Map();
  const seenText = new Map();
  for (const it of items(need("questions"))) {
    const m = QUESTION.exec(it.text);
    if (!m) {
      problems.push('Questions: cannot parse "' + short(it.text) + '" (want: - Qn [Field] Question? — not derivable: where you looked)');
      continue;
    }
    const [, id, field, q, note] = m;
    if (questions.has(id)) problems.push(id + ": used twice");
    questions.set(id, { field, q });
    if (!note || !note.trim()) problems.push(id + ': no "not derivable" note; say where you looked before asking');
    const f = norm(field);
    if (seenFields.has(f)) problems.push(id + " and " + seenFields.get(f) + " both ask about " + field + "; one question per field");
    else seenFields.set(f, id);
    const t = norm(q);
    if (seenText.has(t)) problems.push(id + " repeats " + seenText.get(t));
    else seenText.set(t, id);
    // Backstop for the gather step: a declared source that already labels this field answers it.
    const label = f.replace(/[^a-z0-9]+/g, "[\\s_-]*");
    const labelled = new RegExp('^\\s*(?:[-*>#]+\\s*)?"?' + label + '"?\\s*[:=]\\s*\\S', "i");
    for (const [src, lines] of files) {
      const n = lines.findIndex((l) => labelled.test(l));
      if (n >= 0) problems.push(id + ": " + src + ":" + (n + 1) + " already gives " + field + "; derive it ([derived: " + src + ":" + (n + 1) + "]) instead of asking");
    }
  }

  function checkTags(label, text, value) {
    const ts = tagsOf(text);
    if (!ts.length) {
      problems.push(label + ": no source tag; an untagged value is an assumption");
      return ts;
    }
    for (const t of ts) {
      if (t.kind === "stated") {
        const q = /^"(.+)"$/.exec(t.arg);
        if (!q) problems.push(label + ": [stated] needs the owner's words in quotes");
        else if (!ask.includes(norm(q[1]))) problems.push(label + ': "' + short(q[1]) + '" is not in the Ask');
      } else if (t.kind === "derived") {
        const cite = t.arg.replace(/`/g, "");
        const src = cite.replace(/:\d+(-\d+)?$/, "");
        if (!src) problems.push(label + ": [derived] with no citation is an assumption");
        else if (!sources.includes(src)) problems.push(label + ": derived from " + src + ", which is not under Sources checked");
        else if (root && src !== "conversation") {
          const p = citeProblem(root, cite, src);
          if (p) problems.push(label + ": " + p);
        }
      } else if (t.kind === "blank") {
        blanks.push(label);
        if (value && !/^(_+|\?|—)$/.test(value)) problems.push(label + ": marked blank but holds a value; blanks stay empty");
        if (!questions.has(t.arg)) problems.push(label + ": blank with no question; add one, or drop the field if it cannot change the spec");
      } else {
        if (!questions.has(t.arg)) problems.push(label + ": [" + t.kind + ": " + t.arg + "] names no question");
        if (t.kind === "delegated") delegated.add(t.arg);
      }
    }
    if (!value && !ts.some((t) => t.kind === "blank")) problems.push(label + ": empty value; mark it [blank: Qn]");
    return ts;
  }

  const facts = new Map();
  for (const it of items(need("facts"))) {
    const i = it.text.indexOf(":");
    if (i < 1) {
      problems.push('Facts: cannot parse "' + short(it.text) + '" (want: - Field: value [tag])');
      continue;
    }
    const name = it.text.slice(0, i).trim();
    const rest = it.text.slice(i + 1);
    facts.set(norm(name), { name, tags: checkTags("Facts: " + name, rest, untag(rest)) });
  }

  for (const [id, q] of questions) {
    const f = facts.get(norm(q.field));
    if (!f) {
      problems.push(id + ': field "' + q.field + '" is not in Facts (orphan question)');
      continue;
    }
    if (!f.tags.some((t) => ["blank", "answer", "delegated"].includes(t.kind) && t.arg === id)) {
      const known = f.tags.find((t) => t.kind === "stated" || t.kind === "derived");
      problems.push(id + ": " + (known ? "asks about " + f.name + ", which is already " + known.kind : f.name + " does not point back to it"));
    }
  }

  if (stage !== "questions") {
    for (const b of blanks) problems.push(b + ": still blank; blocks sign-off");

    const ac = split(need("acceptance criteria"), /^### (.+?)\s*$/);
    const runnable = (label, it, behaviour) => {
      const c = it.extra.map((l) => /^(check|procedure):\s*(.*)$/i.exec(l)).find(Boolean);
      if (!c || !c[2].trim()) problems.push(label + ": no check: or procedure: line");
      else if (c[1].toLowerCase() === "check" && !/`[^`]+`/.test(c[2])) problems.push(label + ": check: needs a command in backticks");
      else if (NOT_DETERMINISTIC.test(c[2])) problems.push(label + ": check is a judgment call, not a runnable check");
      else if (c[1].toLowerCase() === "check") {
        const cmd = /`([^`]+)`/.exec(c[2])[1];
        if (invokesCheckSpec(cmd)) problems.push(label + ": check must not invoke check-spec (self-call hangs)");
        if (behaviour && existenceOnly(cmd)) problems.push(label + ": check only tests that a path exists, so it passes whether or not the behaviour works; run the behaviour");
        const tm = it.extra.map((l) => /^timeout:\s*(\d+)\s*s?$/i.exec(l.trim())).find(Boolean);
        const timeoutMs = tm ? Number(tm[1]) * 1000 : undefined;
        checks.push({ label, cmd, missing: root ? missingPaths(cmd, root) : [], timeoutMs });
      }
    };
    const list = (name, label) => {
      if (S["acceptance criteria"] && !ac[name]) problems.push("Acceptance criteria: missing ### " + label);
      return items(ac[name] ?? []);
    };
    if (S["acceptance criteria"] && !(ac["green means"] ?? []).join(" ").trim()) problems.push("Acceptance criteria: ### Green means is empty");
    const reqs = list("requirements", "Requirements");
    // A play method names an affordance as the spec writes it, e.g. ?testMode=1 (backticks ignored).
    const affKey = (x) => x.toLowerCase().replace(/[\`*]/g, "").replace(/\s+/g, " ").trim();
    const affText = (ac["test affordances"] ?? []).filter((l) => /^- /.test(l)).join("\n");
    if (ac.requirements && !reqs.length) problems.push("Acceptance criteria: no requirements");
    for (const r of reqs) {
      const label = 'Requirement "' + short(untag(r.text)) + '"';
      checkTags(label, r.text, untag(r.text));
      runnable(label, r, true);
      const play = r.extra.map((l) => /^play:\s*(.*)$/i.exec(l)).find(Boolean);
      const pv = play ? play[1].replace(/\`/g, "").trim() : "";
      const via = /^via\s+(.+)$/i.exec(pv)?.[1].trim();
      if (!play) problems.push(label + ": no play: line; say how it is shown in play (play: input, or play: via <affordance> from ### Test affordances), or play: none — <reason> if a user cannot see it");
      else if (/^none\b/i.test(pv)) {
        if (!/^none\b\W*\w+/i.test(pv)) problems.push(label + ": play: none needs the reason a user cannot see it (play: none — <reason>)");
      } else if (!/^input$/i.test(pv) && !via) problems.push(label + ": play: takes input, via <affordance>, or none — <reason>");
      else if (via && !affKey(affText).includes(affKey(via))) problems.push(label + ": affordance " + via + " is not listed under ### Test affordances");
    }
    const keep = list("must not change", "Must not change");
    if (ac["must not change"] && !keep.length) problems.push("Acceptance criteria: Must not change is empty; list behaviour that must stay the same");
    for (const k of keep) {
      const label = 'Must not change "' + short(untag(k.text)) + '"';
      checkTags(label, k.text, untag(k.text));
      runnable(label, k);
    }
    list("working hypotheses", "Working hypotheses");
    // Optional: test-build-only setup a checker may use to reach a state (e.g. ?level=3); each proves it is off in production.
    for (const t of items(ac["test affordances"] ?? [])) {
      const label = 'Test affordance "' + short(untag(t.text)) + '"';
      checkTags(label, t.text, untag(t.text));
      runnable(label, t, false);
    }
    if (S["acceptance criteria"] && !(ac["check location"] ?? []).join(" ").trim()) problems.push("Acceptance criteria: ### Check location is empty");

    for (const [name, label] of [["in scope", "In scope"], ["out of scope", "Out of scope"]]) {
      const its = items(need(name));
      if (S[name] && !its.length) problems.push(label + ": needs at least one item");
      for (const it of its) checkTags(label + ' "' + short(untag(it.text)) + '"', it.text, untag(it.text));
    }

    const so = (S["sign-off"] ?? []).join("\n");
    const fp = fingerprint(text);
    const f = /^Fingerprint:\s*([0-9a-f]{12})\b/im.exec(so);
    const a = /^Approved:\s*"([^"]+)"/im.exec(so);
    if (!S["sign-off"]) problems.push("missing section: ## sign-off");
    if (!f) problems.push("Sign-off: no fingerprint; current is " + fp);
    else if (f[1] !== fp) problems.push("Sign-off: fingerprint " + f[1] + " is stale (spec is now " + fp + "); show it again and get a new approval");
    if (!a) problems.push('Sign-off: no approval recorded; waiting for "approve ' + fp + '"');
    else if (!a[1].includes(fp)) problems.push("Sign-off: the approval does not quote the current fingerprint " + fp);
    const shown = /^Delegated shown:\s*(.*)$/im.exec(so)?.[1] ?? "";
    for (const d of delegated) if (!new RegExp("\\b" + d + "\\b").test(shown)) problems.push("Sign-off: delegated " + d + " not shown back (Delegated shown: " + d + " = <value>)");
  }

  return { ok: problems.length === 0, problems, blanks, checks, fingerprint: fingerprint(text) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args.splice(i, 2)[1] : undefined;
  };
  const stage = opt("--stage") ?? "ready";
  const root = opt("--root");
  const timeout = Number(opt("--timeout") ?? DEFAULT_CHECK_TIMEOUT_MS / 1000);
  const fpOnly = args.includes("--fingerprint");
  const run = args.includes("--run");
  const file = args.filter((a) => a !== "--fingerprint" && a !== "--run")[0];
  if (!file || !["questions", "ready"].includes(stage) || (run && (!root || stage !== "ready")) || !(timeout > 0)) {
    console.error("usage: check-spec.mjs [--stage questions|ready] [--root <dir>] <spec> | --run --root <dir> [--timeout <seconds>] <spec> | --fingerprint <spec>");
    process.exit(2);
  }
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    console.error("check-spec: cannot read " + file + " (" + (e.code || e.message) + ")");
    process.exit(2);
  }
  if (fpOnly) {
    console.log(fingerprint(text));
    process.exit(0);
  }
  const r = checkSpec(text, { stage, root });
  for (const p of r.problems) console.log("- " + p);
  if (r.blanks.length) console.log("Flagged blanks: " + r.blanks.join("; "));
  console.log(r.ok ? (stage === "questions" ? "QUESTIONS OK" : "READY") + " (fingerprint " + r.fingerprint + ")" : "NOT READY: " + r.problems.length + " problem(s)");
  if (!run) {
    // Specs are signed before the checks are written, so a missing path is listed, not failed; --run fails it.
    const pending = [...new Set(r.checks.flatMap((c) => c.missing))];
    if (pending.length) console.log("Check paths not found yet (--run fails on these): " + pending.join(", "));
    process.exit(r.ok ? 0 : 1);
  }
  const ran = runChecks(r.checks, root, { timeoutMs: timeout * 1000 });
  logFailures(root, ran, new Date(), relative(resolve(root), resolve(file)));
  for (const c of ran) console.log((c.ok ? "PASS " : "FAIL ") + c.label + ": `" + c.cmd + "` " + c.result);
  const failed = ran.filter((c) => !c.ok).length;
  if (!ran.length) console.log("CHECKS FAILED: the spec has no check: commands to run");
  else console.log(failed ? "CHECKS FAILED: " + failed + " of " + ran.length : "CHECKS PASS: " + ran.length + " of " + ran.length);
  process.exit(r.ok && ran.length && !failed ? 0 : 1);
}
