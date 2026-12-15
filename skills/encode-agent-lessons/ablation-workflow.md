# Rule / skill ablation

```markdown
## Candidate
Rule or skill: <name>

## Hypothesis
What mistake it prevents.

## Task set
3–5 representative prompts that historically triggered the mistake, plus successful cases the rule must not break.

## Runs
| Task | With instruction | Without instruction | Delta |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |

## Decision
- [ ] Keep and refresh wording
- [ ] Remove (no effect)
- [ ] Promote to CI / code (effect only when enforced mechanically)

## Comparing harness variants

To judge a harness change rather than one rule, hold the model, the tasks, and the attempt count fixed and change **one part per variant**, starting from the current setup as baseline. Use real tasks from recent work, each with a check that passes or fails without a human; repeat attempts because runs vary. Compare pass rate first, then cost, and keep the winner.

## After model upgrades
Re-run the same ablation when the **model or agent runtime changes**—old “helpful” rules may be noise or harmful on the new stack.

### Rules bankruptcy (prune after model or runtime changes)

Ablation above tests one candidate at a time. When the model or runtime changes, or rules have piled up, prune the whole set:

1. **List** every rule, skill and hook, each with the reason it exists (the mistake it prevents).
2. **Remove** them for the test run, **except guardrails**: checks, limits/caps, allow-lists, and gates on irreversible steps always stay (see Meta-loop rule).
3. **Test** on the current model with the task set above.
4. **Add back only** instructions whose absence makes the model **repeatedly stumble**. Everything else stays out.

This complements adding rules: encode a correction on its second occurrence under the current model; prune after the model or runtime changes.

## Meta-loop rule
A loop that improves the setup **must not edit its own guardrails** (checks, caps, allow-lists). Those files live outside the agent’s write scope—same as `../design-agent-loop/green-check-template.md`.

## Notes
```