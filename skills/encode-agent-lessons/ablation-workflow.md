# Rule / skill ablation

```markdown
## Candidate
Rule or skill: <name>

## Hypothesis
What mistake it prevents.

## Task set
3–5 representative prompts that historically triggered the mistake.

## Runs
| Task | With instruction | Without instruction | Delta |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |

## Decision
- [ ] Keep and refresh wording
- [ ] Remove (no effect)
- [ ] Promote to CI / code (effect only when enforced mechanically)

## After model upgrades
Re-run the same ablation when the **model or agent runtime changes**—old “helpful” rules may be noise or harmful on the new stack.

## Meta-loop rule
A loop that improves the setup **must not edit its own guardrails** (checks, caps, allow-lists). Those files live outside the agent’s write scope—same as `design-agent-loop/green-check-template.md`.

## Notes
```