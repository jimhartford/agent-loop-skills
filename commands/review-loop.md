---
name: review-loop
description: Review an agent loop, harness, or skill against the plugin failure-mode checklist and evidence ladder.
---

# Review loop / harness / skill

Run this as a structured review with the human. Load the skill `review-skill-or-loop` and its checklist helper.

## Inputs to collect

- What is being reviewed (loop definition, skill file, crew sheet, or live run logs)?
- What is the stated green check?
- What evidence types does the loop actually accept today?

## Steps

1. **Ladder placement** — Which level (harness / loop / graph) is this design on? Is anything skipped?
2. **Green check** — Can the check fail before the fix? Has anyone watched it fail once?
3. **Evidence** — Rank proofs used (deterministic, observable, independent, self-report). Reject loops that treat "agent says done" as sufficient.
4. **Feedback shape** — On failure, does the system emit EXPECTED vs SAW, a FENCE for the next attempt, and DEAD ENDS so retries do not repeat?
5. **Exits** — Are there explicit stops: green, same failure twice, budget exceeded?
6. **Gates** — Where work leaves a node, what is frozen? What gate uses cost-of-undo, not model confidence?
7. **Crew / roles** — One job per agent? Separate checker that does not implement fixes?
8. **Structure vs advice** — Could a recurring correction move down the inverted pyramid (API, CI, lint) instead of more prose?

## Output

- Pass / fail per checklist section with cited evidence (commands run, artifacts paths, diffs).
- Top three changes ranked by leverage (structure > check > prompt).
- If reviewing a skill file, propose concrete edits and re-run this command after edits.