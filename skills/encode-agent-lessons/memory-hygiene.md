# Memory hygiene

| Store | Holds | When |
| --- | --- | --- |
| **Live source** | plan, price, status, assignee | Fetch before any action; never trust stale memory |
| **Task state** | current objective, card status | Board / PROGRESS files |
| **Skill / rule** | how to do repeatable work | Shared library |
| **Slow memory** | stable preferences, definitions | Only if wrong recall cannot change an action |

### Fetch, never remember

If being wrong could **change an action** (billing tier, refund policy, production flag), reopen the authoritative system every run.

### Fast fact in slow memory

Classic failure: account downgraded in CRM; bot still “remembers” enterprise allowances.

### Contradicting memory

When stored rules, skills, or notes disagree, an agent may quietly pick one and answer with confidence. On review (or before encoding a new rule), look for pairs that conflict and **log them instead of resolving them**: quote both sides verbatim, note each side's underlying assumption (apparent clashes often rest on different assumptions), and leave the originals untouched. The human decides; both sides can be right in different contexts. Before answering from a stored rule, check whether an open conflict is logged for it.

For stored facts about the outside world that cannot be fetched live, record when the fact was **last checked**. Flag old ones for re-confirmation, but skip entries with no real date rather than assigning one. A date cutoff is a filter, not judgment, and drifting numbers across entries are easy to miss.

### Self-made rules

Separate facts the run observed, with their evidence, from rules the agent wrote for itself during long tasks. Keep the facts; list the self-made rules and propose dropping the ones nobody asked for, since they accumulate as overcaution. Propose only; shared standards change only with human approval (`../staff-a-crew/operating-guardrails.md`), and a rule that may still help is ablated before it is dropped (`ablation-workflow.md`).

### After correction

Write the **general rule** into playbook/skill/check; ablate chat-only reminders.

Periodic routine review (runs, useful output, cost): see `../staff-a-crew/cost-audit.md`.
