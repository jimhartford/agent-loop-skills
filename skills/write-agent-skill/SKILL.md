---
name: write-agent-skill
description: >-
  Draft or update a reusable agent skill (SKILL.md method). Use when a one-off
  task worked and should become a repeatable workflow with validation and gates.
---

# Write agent skill

## When to use

- A manual agent run succeeded and will run again (daily, on events, or on handoff).
- Rules keep leaking into task messages and get lost.
- You need validation and approval boundaries inside the method, not in your head.

## Skill contents (required sections)

Mirror the six fields from durable-agent practice:

1. **When to use** — trigger phrasing the router can match (keep `description` frontmatter aligned).
2. **Required inputs and access** — repos, credentials, data sources; what to do if access is missing.
3. **Sequence of work** — numbered steps; decision points explicit.
4. **How to validate** — failable checks; see `design-agent-loop` green-check template.
5. **What to return** — format, receipts, partial vs complete.
6. **What requires approval** — writes, sends, spends, prod.

Add:

- **No-data / stale-data policy** — if a source is empty, unreachable, or outdated, what to skip, retry, or escalate (never guess silently).
- **Partial completion** — where to report progress when blocked mid-sequence.
- **Never-line** — actions the skill must not perform even if convenient (publish, migrate, spend, etc.).
- **Standing rules** — also copy enduring constraints to wherever the platform reloads every run (rules, description/About, skill library)—not only chat memory. See `encode-lessons-in-structure/lesson-encoding-order.md`.

## Workflow

1. Run the task once manually with a clear finish line.
2. Capture the successful path in `skill-outline-template.md`.
3. Add validation and never-line before saving as `SKILL.md` under `skills/<name>/`.
4. Dry-run: ask the agent to **rehearse** (list steps without side effects).
5. Only then attach schedules or automation (see `staff-a-crew`).

## Progressive disclosure

- Keep `SKILL.md` under ~150 lines; move checklists and long templates to sibling files.
- Frontmatter `name` must match directory name (kebab-case).

## Return

New or updated skill tree, dry-run transcript summary, and open questions for human review.