---
name: write-agent-skill
description: >-
  Turn a reliable manual run into a reusable SKILL.md. Use when a workflow will
  repeat and needs triggers, per-step done checks, validation, and approvals.
---

# Write agent skill

## When to use

Repeatable workflow; rules leaking into one-off messages; validation belongs in the method.

## Frontmatter

`description` must state **when to trigger** (specific situations the router can match).

## Skill body

1. When to use  
2. Inputs & access (+ missing access)  
3. Steps — each with a **checkable done condition**  
4. Validation — `../design-agent-loop/green-check-template.md`  
5. Return + receipts  
6. Approvals  
7. No-data / stale-data; partial completion — report only numbers and quotes actually pulled, with sources; say when a sample is too small; never invent — unsourced fields stay blank and flagged  
8. Never-line  

Where standing rules belong: see `../encode-agent-lessons/lesson-encoding-order.md`.

## Workflow

Run once → `skill-outline-template.md` → dry-run rehearsal → then `staff-a-crew` automation.

If the steps came from a demonstration or screen recording instead of a written run, treat the drafted skill as a draft: add the decision rules, failure handling, and approval points the recording cannot show, and keep secrets out of the demonstration.

Keep SKILL.md short; templates alongside. `name` matches folder (kebab-case).

## Return

Skill tree + dry-run notes + open questions.