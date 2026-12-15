---
name: encode-agent-lessons
description: >-
  Use when corrections recur, rules pile up, or suppressions spread. Encodes
  repeat agent mistakes into checks, code, and skills—not chat.
---

# Encode agent lessons

## Inverted pyramid

1. Codebase / APIs → 2. CI / lint → 3. Rules & skills → 4. Review comments

## Encoding order

`lesson-encoding-order.md`: setup → check → skill/rule → **memory last**. General rule, not incident story. `memory-hygiene.md`: fetch facts that could change actions; memory holds history, each entry with source and last-checked date.

Where standing rules belong: see `lesson-encoding-order.md`.

## When to use

Repeated chat corrections (the **second** time the same correction is needed, encode it—don't wait for a third); viral suppressions; contradictory rules or memories (log both sides with quotes and assumptions; don't merge or delete; `memory-hygiene.md`). An **escaped defect** from the independent acceptance check (`../design-agent-loop/acceptance-check-template.md`) is a lesson candidate.

## Workflows

**Copied example:** trace bad agent edit → fix example before new instructions (`inverted-pyramid.md`).

**Mechanics:** lint + CI, or API that blocks the wrong path.

**Ablate:** `ablation-workflow.md`; rules bankruptcy: prune after model changes.

## Return

Pyramid placement, PRs, ablation plan.