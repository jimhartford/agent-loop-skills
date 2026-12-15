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

/** Cursor docs do not publish a hard max; keep descriptions discoverable. */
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
  if (!match) {
    fail(`${filePath}: missing YAML frontmatter`);
    return null;
  }
  try {
    return YAML.parse(match[1]);
  } catch (e) {
    fail(`${filePath}: invalid YAML frontmatter: ${e.message}`);
    return null;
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
const skillsDir = resolve(root, "skills");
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
    if (!fm) continue;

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
  }
}

// --- rules (.mdc) ---
const rulesDir = resolve(root, "rules");
if (existsSync(rulesDir)) {
  for (const file of readdirSync(rulesDir)) {
    if (!file.endsWith(".mdc")) continue;
    const path = join(rulesDir, file);
    const fm = parseFrontmatter(readFileSync(path, "utf8"), `rules/${file}`);
    if (fm && typeof fm.description !== "string") {
      fail(`rules/${file}: frontmatter 'description' required`);
    }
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
  }
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log("Plugin validation passed.");
console.log(`  manifest: .cursor-plugin/plugin.json (name: ${pluginJson.name})`);
console.log(
  `  skills: ${readdirSync(skillsDir).filter((n) =>
    existsSync(join(skillsDir, n, "SKILL.md"))
  ).length}`
);
process.exit(0);