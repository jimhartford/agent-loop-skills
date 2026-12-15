#!/usr/bin/env node
// Keeps the per-tool adapters in step with the canonical sources.
//   node scripts/sync-adapters.mjs          write generated files and versions
//   node scripts/sync-adapters.mjs --check  exit 1 if anything is out of sync
// Canonical sources: skills/ (all playbooks), skills/design-agent-loop/engineering-ladder.md
// (the ladder rule), and .cursor-plugin/plugin.json "version".

import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const LADDER_SOURCE = "skills/design-agent-loop/engineering-ladder.md";
export const VERSION_SOURCE = ".cursor-plugin/plugin.json";
export const VERSIONED_MANIFESTS = [
  "plugin.json",
  ".claude-plugin/plugin.json",
  "gemini-extension.json",
  "package.json",
];

const GENERATED_NOTE =
  "<!-- Generated from " + LADDER_SOURCE + " by scripts/sync-adapters.mjs. Edit that file, then run: npm run sync -->";

const MDC_FRONTMATTER = [
  "---",
  "description: >-",
  "  Harness, loop, and graph ladder for agent systems. Use when scoping autonomy,",
  "  designing checks, staffing bots, or deciding where human judgment belongs.",
  "alwaysApply: false",
  "---",
].join("\n");

// Rule-only line: not copied into AGENTS.md or the ladder block, which would be circular.
const MDC_SETUP_LINE =
  "**Project setup:** if the project's root `AGENTS.md` has a stale `kata:ladder` block, refresh it with `/sync-ladder` (or the `design-agent-loop` skill's `scripts/ensure-agents-ladder.mjs`); if it has no block or no file, ask the owner before adding one. Skip both when the file contains `<!-- kata:ladder:off -->`.";

const AGENTS_INTRO = [
  "# kata",
  "",
  "Portable agent-design playbooks. Each skill lives in `skills/<name>/SKILL.md` (Agent Skills format). Load the matching skill by name instead of improvising.",
  "",
  "## Working in this repo",
  "",
  "- `skills/` is the only canonical copy of the playbooks. The adapters (`.cursor-plugin/`, `.claude-plugin/`, `.agents/plugins/`, `plugin.json`, `gemini-extension.json`, `commands/*.toml`) only point at it.",
  "- The ladder below and `rules/agentic-engineering-ladder.mdc` are generated from `" + LADDER_SOURCE + "`. Edit the source, then run `npm run sync`.",
  "- `skills/design-agent-loop/scripts/ensure-agents-ladder.mjs` writes the ladder into other projects' `AGENTS.md` (hooks in `hooks/`, command `/sync-ladder`).",
  "- To release, bump `version` in `" + VERSION_SOURCE + "`, run `npm run sync`, then `npm ci && npm run validate`.",
  "",
  "## Agentic engineering ladder",
  "",
].join("\n");

const read = (rel) => readFileSync(resolve(root, rel), "utf8");

export function expectedFiles() {
  const ladder = read(LADDER_SOURCE).trimEnd() + "\n";
  const out = {
    "rules/agentic-engineering-ladder.mdc":
      MDC_FRONTMATTER + "\n\n" + GENERATED_NOTE + "\n\n" + MDC_SETUP_LINE + "\n\n" + ladder,
    "AGENTS.md":
      AGENTS_INTRO + "\n" + GENERATED_NOTE + "\n\n" + ladder.replace(/^# .*\n+/, ""),
  };
  const version = JSON.parse(read(VERSION_SOURCE)).version;
  for (const rel of VERSIONED_MANIFESTS) {
    if (!existsSync(resolve(root, rel))) continue;
    const json = JSON.parse(read(rel));
    json.version = version;
    out[rel] = JSON.stringify(json, null, 2) + "\n";
  }
  return out;
}

export function outOfSync() {
  const stale = [];
  for (const [rel, want] of Object.entries(expectedFiles())) {
    const path = resolve(root, rel);
    if (!existsSync(path) || readFileSync(path, "utf8") !== want) stale.push(rel);
  }
  return stale;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const stale = outOfSync();
    if (stale.length) {
      console.error("Out of sync (run npm run sync): " + stale.join(", "));
      process.exit(1);
    }
    console.log("Adapters in sync.");
  } else {
    for (const [rel, want] of Object.entries(expectedFiles())) {
      writeFileSync(resolve(root, rel), want);
      console.log("wrote " + rel);
    }
  }
}
