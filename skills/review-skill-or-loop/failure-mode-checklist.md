# Failure-mode checklist

Mark each line **pass / fail / n/a** with evidence.

## Harness

- [ ] Smallest tool set that can run the green check (no overlapping redundant tools)
- [ ] External memory (PROGRESS, commits, artifacts by reference)
- [ ] Walls are permissions/budgets, not "please don't" instructions
- [ ] Sandbox or least-privilege for risky commands

## Loop

- [ ] Green check written before implementation; can fail pre-fix
- [ ] Loop rejects self-report as sole proof
- [ ] Feedback includes EXPECTED, SAW, FENCE, DEAD ENDS on failure
- [ ] Exits: green, same failure twice, budget
- [ ] No infinite retry on identical SAW

## Graph

- [ ] Nodes split where failures are independent
- [ ] Habit arrows removed (early-start test documented)
- [ ] Each worker has isolated context ("room")
- [ ] Gate at node exit; freeze on pass
- [ ] Rerun only failed node, not entire batch

## Skill / crew

- [ ] One clear job per agent; never-line present
- [ ] Checker does not implement fixes it is meant to judge
- [ ] Handoff note carries state, not full chat
- [ ] Event triggers preferred over polling clocks where possible
- [ ] One reliable manual run before automation
- [ ] No-data / stale-data policy explicit
- [ ] Receipts required (links, logs, skipped items listed)

## SDLC / codebase (Grok SDLC themes)

- [ ] Traced a past bad agent change to an example it copied; example fixed?
- [ ] Recurring correction encoded below review comments (lint, API, structure)
- [ ] Verification path exists for the feature class (not only diff review)

## Human placement

- [ ] Human only where undo is costly or impossible
- [ ] Labels (e.g. "touches auth") separated from policy (how many approvals) in code/config