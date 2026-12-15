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

### After correction

Write the **general rule** into playbook/skill/check; ablate chat-only reminders.

### Friday hygiene

Ops (or human): for each routine—runs, useful output, cost, “would I miss this if paused?”