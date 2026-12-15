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

### After correction

Write the **general rule** into playbook/skill/check; ablate chat-only reminders.

### Friday hygiene

Ops (or human): for each routine—runs, useful output, cost, “would I miss this if paused?”