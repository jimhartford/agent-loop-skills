#!/usr/bin/env node
// Validates kata's canonical skills and every per-tool adapter.
// Run: npm ci && npm run validate

import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { resolve, dirname, join, relative } from "path";
import Ajv2020 from "ajv/dist/2020.js";
import YAML from "yaml";
import { root, outOfSync, VERSION_SOURCE } from "./sync-adapters.mjs";

const skillsDir = join(root, "skills");
const MAX_DESCRIPTION = 1024;
// Agent Skills spec: 1-64 chars, lowercase letters, digits, hyphens; no leading,
// trailing, or doubled hyphen.
const SKILL_NAME = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

let errors = 0;
const fail = (m) => {
  console.error("ERROR: " + m);
  errors++;
};
const rel = (p) => relative(root, p);

function readJson(relPath, { required = true } = {}) {
  const path = join(root, relPath);
  if (!existsSync(path)) {
    if (required) fail(relPath + " not found");
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    fail(relPath + ": invalid JSON: " + e.message);
    return null;
  }
}

function parseFrontmatter(content, label) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  try {
    return YAML.parse(m[1]);
  } catch (e) {
    fail(label + ": invalid YAML frontmatter: " + e.message);
    return null;
  }
}

const skillNames = existsSync(skillsDir)
  ? readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(skillsDir, d.name, "SKILL.md")))
      .map((d) => d.name)
  : [];

// ---------------------------------------------------------------- manifests
const cursor = readJson(VERSION_SOURCE);
if (!cursor) process.exit(1);
const NAME = cursor.name;
const VERSION = cursor.version;
if (typeof NAME !== "string" || !SKILL_NAME.test(NAME)) fail(VERSION_SOURCE + ": name must be kebab-case");
if (typeof VERSION !== "string" || !SEMVER.test(VERSION)) fail(VERSION_SOURCE + ": version must be semver");

function checkPluginManifest(relPath, json) {
  if (!json) return;
  if (json.name !== NAME) fail(relPath + ": name " + JSON.stringify(json.name) + " must be " + JSON.stringify(NAME));
  if (json.version !== VERSION) fail(relPath + ": version " + JSON.stringify(json.version) + " must match " + VERSION_SOURCE + " (" + VERSION + ")");
  if (json.author !== undefined && (typeof json.author !== "object" || typeof json.author.name !== "string")) {
    fail(relPath + ": author must be an object with a name");
  }
}

// Agent Plugins 1.0 (Codex, GitHub Copilot, VS Code, Cursor, Grok Bot, Kiro, ...)
const agentPlugin = readJson("plugin.json");
if (agentPlugin) {
  const schema = JSON.parse(readFileSync(join(root, "scripts/schemas/agent-plugins-1.0.0.plugin.schema.json"), "utf8"));
  const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
  if (!validate(agentPlugin)) {
    for (const e of validate.errors) fail("plugin.json (Agent Plugins 1.0): " + (e.instancePath || "/") + " " + e.message);
  }
  checkPluginManifest("plugin.json", agentPlugin);
}

// Claude Code (also read by Grok Build CLI and Copilot CLI legacy plugins)
checkPluginManifest(".claude-plugin/plugin.json", readJson(".claude-plugin/plugin.json"));

// Gemini CLI extension
const gemini = readJson("gemini-extension.json");
checkPluginManifest("gemini-extension.json", gemini);
if (gemini?.contextFileName) {
  for (const f of [].concat(gemini.contextFileName)) {
    if (!existsSync(join(root, f))) fail("gemini-extension.json: contextFileName " + f + " not found");
  }
}

function checkSourcePath(label, p, manifestRel) {
  if (typeof p !== "string" || !p.startsWith("./") || p.split("/").includes("..")) {
    fail(label + ": source path " + JSON.stringify(p) + " must start with ./ and stay inside the repo");
    return;
  }
  const dir = join(root, p);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    fail(label + ": source path " + p + " is not a directory");
    return;
  }
  const manifest = manifestRel.map((m) => join(dir, m)).find((m) => existsSync(m));
  if (!manifest) fail(label + ": " + p + " has none of " + manifestRel.join(", "));
  else if (JSON.parse(readFileSync(manifest, "utf8")).name !== NAME) fail(label + ": " + rel(manifest) + " name mismatch");
}

function checkMarketplace(relPath, { entrySource, manifests, extra }) {
  const m = readJson(relPath);
  if (!m) return;
  if (typeof m.name !== "string" || !m.name) fail(relPath + ": name required");
  if (!Array.isArray(m.plugins) || m.plugins.length === 0) {
    fail(relPath + ": plugins[] required");
    return;
  }
  m.plugins.forEach((p, i) => {
    const label = relPath + " plugins[" + i + "]";
    if (p.name !== NAME) fail(label + ": name must be " + NAME);
    checkSourcePath(label, entrySource(p), manifests);
    if (p.version !== undefined && p.version !== VERSION) fail(label + ": version must match " + VERSION);
    extra?.(p, label);
  });
  return m;
}

// Cursor marketplace (also how the Grok Build Agents Window imports a repo)
const cursorMkt = checkMarketplace(".cursor-plugin/marketplace.json", {
  entrySource: (p) => p.source,
  manifests: [".cursor-plugin/plugin.json"],
});
if (cursorMkt && typeof cursorMkt.owner?.name !== "string") fail(".cursor-plugin/marketplace.json: owner.name required");

// Claude Code marketplace (also read by Grok Build CLI)
const claudeMkt = checkMarketplace(".claude-plugin/marketplace.json", {
  entrySource: (p) => (typeof p.source === "string" ? p.source : p.source?.path),
  manifests: [".claude-plugin/plugin.json"],
});
if (claudeMkt && typeof claudeMkt.owner?.name !== "string") fail(".claude-plugin/marketplace.json: owner.name required");

// Codex repo marketplace
checkMarketplace(".agents/plugins/marketplace.json", {
  entrySource: (p) => (typeof p.source === "string" ? p.source : p.source?.path),
  manifests: ["plugin.json", ".codex-plugin/plugin.json"],
  extra: (p, label) => {
    if (!p.policy?.installation || !p.policy?.authentication) fail(label + ": policy.installation and policy.authentication required");
    if (typeof p.category !== "string") fail(label + ": category required");
  },
});

// ---------------------------------------------------------------- generated files
for (const f of outOfSync()) fail(f + " is out of sync with its source (run npm run sync)");

// ---------------------------------------------------------------- skills
const BACKTICK_REF = /`([.a-z0-9][A-Za-z0-9./_-]*\.(?:mdc?|mjs))`/g;
// Relative markdown links: [text](path) or [text](path#anchor); URLs and pure anchors are skipped.
const MD_LINK = /\]\((?!https?:|mailto:|#)([^)\s#]+)(?:#[^)]*)?\)/g;

function checkRefs(filePath, { inSkill }) {
  const content = readFileSync(filePath, "utf8");
  const label = rel(filePath);
  for (const [, target] of content.matchAll(MD_LINK)) {
    if (!existsSync(join(dirname(filePath), target))) fail(label + ": broken link (" + target + ")");
  }
  for (const [, ref] of content.matchAll(BACKTICK_REF)) {
    if (ref.startsWith(".kata/")) continue; // a path in the user's repo, not in kata
    if (inSkill) {
      // Skills get copied on their own into ~/.agents/skills, .claude/skills, etc.
      // Only paths relative to the skill folder survive that.
      if (/^(skills|rules|commands)\//.test(ref) || ref.endsWith(".mdc")) {
        fail(label + ": `" + ref + "` is a repo path; use a path relative to the skill (`file.md` or `../<skill>/file.md`)");
        continue;
      }
      const cross = /^\.\.\/([a-z0-9-]+)\/(?:[^/]+\/)?[^/]+$/.exec(ref);
      if (ref.startsWith("..") && !(cross && skillNames.includes(cross[1]))) {
        fail(label + ": `" + ref + "` must point at a sibling skill as `../<skill>/file.md`");
        continue;
      }
      if (!existsSync(join(dirname(filePath), ref))) fail(label + ": missing `" + ref + "`");
    } else if (![dirname(filePath), root, ...skillNames.map((n) => join(skillsDir, n))].some((d) => existsSync(join(d, ref)))) {
      fail(label + ": missing `" + ref + "`");
    }
  }
  for (const [, name] of content.matchAll(/\*\*`([a-z][a-z0-9-]+)`\*\*/g)) {
    if (!skillNames.includes(name)) fail(label + ": unknown skill `" + name + "`");
  }
}

if (skillNames.length === 0) fail("skills/ has no skill directories");
for (const ent of readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const skillPath = join(skillsDir, ent.name, "SKILL.md");
  const label = "skills/" + ent.name + "/SKILL.md";
  if (!existsSync(skillPath)) {
    fail(label + " missing");
    continue;
  }
  const fm = parseFrontmatter(readFileSync(skillPath, "utf8"), label);
  if (!fm) {
    fail(label + ": missing frontmatter");
    continue;
  }
  if (typeof fm.name !== "string" || fm.name !== ent.name) fail(label + ": name must match folder " + ent.name);
  else if (!SKILL_NAME.test(fm.name)) fail(label + ": name breaks Agent Skills naming rules");
  if (typeof fm.description !== "string" || !fm.description.trim()) fail(label + ": description required");
  else if (fm.description.length > MAX_DESCRIPTION) fail(label + ": description over " + MAX_DESCRIPTION + " chars");
  for (const f of readdirSync(join(skillsDir, ent.name))) {
    if (f.endsWith(".md")) checkRefs(join(skillsDir, ent.name, f), { inSkill: true });
  }
}

// ---------------------------------------------------------------- rules
const rulesDir = join(root, "rules");
if (existsSync(rulesDir)) {
  for (const file of readdirSync(rulesDir).filter((f) => f.endsWith(".mdc"))) {
    const path = join(rulesDir, file);
    const fm = parseFrontmatter(readFileSync(path, "utf8"), "rules/" + file);
    if (!fm || typeof fm.description !== "string") fail("rules/" + file + ": frontmatter description required");
    checkRefs(path, { inSkill: false });
  }
}

// ---------------------------------------------------------------- commands
const commandsDir = join(root, "commands");
if (existsSync(commandsDir)) {
  const files = readdirSync(commandsDir);
  for (const file of files.filter((f) => f.endsWith(".md"))) {
    const path = join(commandsDir, file);
    const fm = parseFrontmatter(readFileSync(path, "utf8"), "commands/" + file);
    if (!fm || typeof fm.description !== "string") fail("commands/" + file + ": frontmatter description required");
    if (fm?.name && fm.name + ".md" !== file) fail("commands/" + file + ": name must match file name");
    if (!files.includes(file.replace(/\.md$/, ".toml"))) fail("commands/" + file + ": missing Gemini CLI adapter " + file.replace(/\.md$/, ".toml"));
    checkRefs(path, { inSkill: false });
  }
  for (const file of files.filter((f) => f.endsWith(".toml"))) {
    const raw = readFileSync(join(commandsDir, file), "utf8");
    if (!/^prompt\s*=/m.test(raw)) fail("commands/" + file + ": prompt required");
    if (!/^description\s*=/m.test(raw)) fail("commands/" + file + ": description required");
    if (!files.includes(file.replace(/\.toml$/, ".md"))) fail("commands/" + file + ": no matching .md command");
  }
}

for (const f of ["AGENTS.md", "README.md", "USAGE.md", "SOURCES.md"]) if (existsSync(join(root, f))) checkRefs(join(root, f), { inSkill: false });

if (errors > 0) {
  console.error("\nValidation failed with " + errors + " error(s).");
  process.exit(1);
}
console.log("Plugin validation passed.");
console.log("  " + NAME + " v" + VERSION + ", skills: " + skillNames.length);
console.log("  manifests: .cursor-plugin, .claude-plugin, plugin.json (Agent Plugins 1.0), gemini-extension.json");
console.log("  marketplaces: .cursor-plugin, .claude-plugin, .agents/plugins");
