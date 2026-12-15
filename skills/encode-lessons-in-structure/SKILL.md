---
name: encode-lessons-in-structure
description: >-
  Move recurring agent mistakes from chat and rules into architecture, CI, and
  APIs. Use after correcting agent output or when rules pile up without effect.
---

# Encode lessons in structure

## Inverted pyramid (strongest → weakest)

1. **Codebase shape** — APIs and architecture that make the right thing easy
2. **Static analysis / CI** — mechanical bans on anti-patterns
3. **Rules and skills** — judgment and process (advice can be ignored)
4. **Review comments** — single-use memory; do not rely for recurring fixes

When the same mistake appears twice, ask: **which lower layer should own this?**

## When to use

- Engineers keep pasting the same correction in chat.
- Lint suppressions or workarounds spread through agent-written files.
- Rules contradict each other or describe dead code.

## Workflows

### Find what the agent copied

1. Pick a recent bad agent change you fixed.
2. List files the agent read; locate the motivating example (suppression, unwrap, shortcut).
3. Fix the example **before** adding another instruction.
4. Watch live runs: trace bad edits to patterns in the repo.

### Turn judgment into mechanics

- Add lint rule → fix violations → enforce in CI (not permanent suppressions).
- Refactor API so the wrong approach is hard to express.

### Ablate rules and skills

See `ablation-workflow.md`. Disable one instruction, rerun representative tasks, compare. Remove noise; keep or promote survivors to CI/code.

### Rules bankruptcy

If rules are stale or contradictory, delete batch, keep only ablation-backed survivors.

### Lesson order and memory

Follow `lesson-encoding-order.md` (setup → check → skill → memory). Apply `memory-hygiene.md` for facts that must be fetched live.

## Return

Pyramid placement for top issues, concrete PRs (lint/API/refactor), ablation plan, and encoding-order notes for repeat mistakes.