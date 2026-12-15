#!/usr/bin/env node

import { readFileSync, existsSync, readdirSync, statSync } from "fs";
import { resolve, dirname, join } from "path";
import { fileURLToPath } from "url";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import YAML from "yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const pluginJsonPath = resolve(root, ".cursor-plugin/plugin.json");
const skillsDir = resolve(root, "skills");

const MAX_SKILL_DESCRIPTION_LENGTH = 1024;
const KEBAB = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const pluginSchema = {
  type: "object",
  required: ["name"],
  additionalProperties: true,
  properties: {
    name: {
      type: "string",
      pattern: "^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$",
    },
  },
};

const validatePlugin = ajv.compile(pluginSchema);

let errors = 0;

function fail(message) {
  console.error(`ERROR: ${message}`);
  errors++;
}

function parseFrontmatter(content, filePath) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  try {
    return YAML.parse(match[1]);
  } catch (e) {
    fail(`${filePath}: invalid YAML frontmatter: ${e.message}`);
    return null;
  }
}

function listSkillNames() {
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(skillsDir, d.name, "SKILL.md")))
    .map((d) => d.name);
}

function resolveHelperRef(ref, fromFile) {
  if (ref.includes("://") || ref.startsWith("http")) return true;
  if (ref.startsWith("rules/")) {
    return existsSync(join(root, ref));
  }
  const skillPath = /^skills\/([a-z0-9-]+)\/(.+)$/.exec(ref);
  if (skillPath) {
    return existsSync(join(skillsDir, skillPath[1], skillPath[2]));
  }
  if (ref.endsWith(".md") || ref.endsWith(".mdc")) {
    const sameDir = join(dirname(fromFile), ref);
    if (existsSync(sameDir)) return true;
    for (const skill of listSkillNames()) {
      if (existsSync(join(skillsDir, skill, ref))) return true;
    }
    return false;
  }
  return null;
}

function checkMarkdownLinks(filePath) {
  const content = readFileSync(filePath, "utf8");
  const rel = filePath.slice(root.length + 1);

  const backtickMd = content.matchAll(/`([a-z0-9][a-z0-9./-]*\.md(?:c)?)`/g);
  for (const [, ref] of backtickMd) {
    if (/^[a-z0-9-]+\/[a-z0-9.-]+\.md$/.test(ref)) {
      const [skill, file] = ref.split("/");
      if (listSkillNames().includes(skill)) {
        if (!existsSync(join(skillsDir, skill, file))) {
          fail(`${rel}: missing skills/${skill}/${file}`);
        }
        continue;
      }
    }
    const ok = resolveHelperRef(ref, filePath);
    if (ok === false) {
      fail(`${rel}: missing referenced file \`${ref}\``);
    }
  }

  const rulesRef = content.matchAll(/`rules\/([a-z0-9-]+\.mdc)`/g);
  for (const [, ref] of rulesRef) {
    if (!existsSync(join(root, "rules", ref))) {
      fail(`${rel}: missing rule \`rules/${ref}\``);
    }
  }

  const skillSlash = content.matchAll(/`([a-z0-9-]+)\/([a-z0-9.-]+\.md)`/g);
  for (const [, skill, file] of skillSlash) {
    if (listSkillNames().includes(skill)) {
      if (!existsSync(join(skillsDir, skill, file))) {
        fail(`${rel}: missing \`skills/${skill}/${file}\` (from \`${skill}/${file}\`)`);
      }
    }
  }

  const skillNames = new Set(listSkillNames());
  for (const m of content.matchAll(/\*\*`([a-z][a-z0-9-]+)`\*\*/g)) {
    const name = m[1];
    if (!skillNames.has(name)) {
      fail(`${rel}: unknown skill \`${name}\``);
    }
  }
}

// --- plugin.json ---
if (!existsSync(pluginJsonPath)) {
  fail(".cursor-plugin/plugin.json not found");
  process.exit(1);
}

let pluginJson;
try {
  pluginJson = JSON.parse(readFileSync(pluginJsonPath, "utf8"));
} catch (e) {
  fail(`plugin.json parse error: ${e.message}`);
  process.exit(1);
}

if (!validatePlugin(pluginJson)) {
  fail("plugin.json schema validation failed:");
  for (const err of validatePlugin.errors) {
    console.error(`  ${err.instancePath || "/"}: ${err.message}`);
  }
}

// --- skills ---
if (!existsSync(skillsDir)) {
  fail("skills/ directory not found");
} else {
  const entries = readdirSync(skillsDir, { withFileTypes: true }).filter((d) =>
    d.isDirectory()
  );

  if (entries.length === 0) {
    fail("skills/ has no skill directories");
  }

  for (const ent of entries) {
    const skillPath = join(skillsDir, ent.name, "SKILL.md");
    if (!existsSync(skillPath)) {
      fail(`skills/${ent.name}/SKILL.md missing`);
      continue;
    }

    const content = readFileSync(skillPath, "utf8");
    const fm = parseFrontmatter(content, `skills/${ent.name}/SKILL.md`);
    if (!fm) {
      fail(`skills/${ent.name}/SKILL.md: missing frontmatter`);
      continue;
    }

    if (typeof fm.name !== "string" || !fm.name) {
      fail(`skills/${ent.name}/SKILL.md: frontmatter 'name' required`);
    } else if (fm.name !== ent.name) {
      fail(
        `skills/${ent.name}/SKILL.md: name "${fm.name}" must match folder "${ent.name}"`
      );
    } else if (!KEBAB.test(fm.name)) {
      fail(`skills/${ent.name}/SKILL.md: name must be kebab-case`);
    }

    if (typeof fm.description !== "string" || !fm.description.trim()) {
      fail(`skills/${ent.name}/SKILL.md: frontmatter 'description' required`);
    } else if (fm.description.length > MAX_SKILL_DESCRIPTION_LENGTH) {
      fail(
        `skills/${ent.name}/SKILL.md: description length ${fm.description.length} exceeds ${MAX_SKILL_DESCRIPTION_LENGTH}`
      );
    }

    for (const f of readdirSync(join(skillsDir, ent.name))) {
      if (f.endsWith(".md")) {
        checkMarkdownLinks(join(skillsDir, ent.name, f));
      }
    }
  }
}

// --- rules ---
const rulesDir = resolve(root, "rules");
if (existsSync(rulesDir)) {
  for (const file of readdirSync(rulesDir)) {
    if (!file.endsWith(".mdc")) continue;
    const path = join(rulesDir, file);
    const fm = parseFrontmatter(readFileSync(path, "utf8"), `rules/${file}`);
    if (fm && typeof fm.description !== "string") {
      fail(`rules/${file}: frontmatter 'description' required`);
    }
    checkMarkdownLinks(path);
  }
}

// --- commands ---
const commandsDir = resolve(root, "commands");
if (existsSync(commandsDir)) {
  for (const file of readdirSync(commandsDir)) {
    if (!/\.(md|mdc|markdown|txt)$/i.test(file)) continue;
    const path = join(commandsDir, file);
    if (!statSync(path).isFile()) continue;
    const raw = readFileSync(path, "utf8");
    if (raw.startsWith("---")) {
      const fm = parseFrontmatter(raw, `commands/${file}`);
      if (fm?.name && !KEBAB.test(fm.name)) {
        fail(`commands/${file}: name must be kebab-case`);
      }
    }
    checkMarkdownLinks(path);
  }
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}

const skillCount = listSkillNames().length;
console.log("Plugin validation passed.");
console.log(`  manifest: .cursor-plugin/plugin.json (name: ${pluginJson.name})`);
console.log(`  skills: ${skillCount}`);
process.exit(0);