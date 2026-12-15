# Memory hygiene

These rules apply to whatever store you already use (an Obsidian vault, files in the repo, a wiki); kata is not a notes app. Where a repo's working memory lives: `../design-agent-loop/memory-layout.md`.

| Store | Holds | When |
| --- | --- | --- |
| **Live source** | plan, price, status, assignee | Fetch before any action (below) |
| **Task state** | current objective, card status | Board / .kata/progress.md |
| **Skill / rule** | how to do repeatable work | Shared library |
| **Slow memory** | stable preferences, definitions | Only if wrong recall cannot change an action |

### Fetch, never remember

If being wrong could **change an action** (billing tier, refund policy, production flag), reopen the authoritative system every run. Read a stored entry directly only for decisions where a stale value is safe; otherwise re-fetch it, whatever its date says.

### Fast fact in slow memory

Classic failure: account downgraded in CRM; bot still “remembers” enterprise allowances.

### Contradicting memory

When stored rules, skills, or notes disagree, an agent may quietly pick one and answer with confidence. On review (or before encoding a new rule), look for pairs that conflict and **log them instead of resolving them**. The same holds when a new finding contradicts a stored entry: record it beside the old one, never overwrite. Quote both sides verbatim, note each side's underlying assumption (apparent clashes often rest on different assumptions), and leave the originals untouched. The human decides; both sides can be right in different contexts. Before answering from a stored rule, check whether an open conflict is logged for it.

### Source and date on every entry

Every stored fact names its **source** (file and line, URL, run ID, or the person who said it) and when it was **last checked**; in a repo, also the repo and commit (`../design-agent-loop/memory-layout.md`). An entry without a real date is **unverified**: re-check it before acting on it, and never invent a date for it. Flag old entries for re-confirmation. A date cutoff is a filter, not judgment, and drifting numbers across entries are easy to miss.

### Shared memory (teams)

A shared memory entry or rule is promoted only after its owner approves it, as defined in the stop rule of `../create-bot-from-spec/SKILL.md` (for example, the owner's approval on a PR to the committed `.kata/` files). Until then it is a candidate and no agent treats it as a rule.

### Self-made rules

Separate facts the run observed, with their evidence, from rules the agent wrote for itself during long tasks. Keep the facts; list the self-made rules and propose dropping the ones nobody asked for, since they accumulate as overcaution. Propose only; shared standards change only with human approval (`../staff-a-crew/operating-guardrails.md`), and a rule that may still help is ablated before it is dropped (`ablation-workflow.md`).

### After correction

Write the **general rule** into playbook/skill/check; ablate chat-only reminders.

Periodic routine review (runs, useful output, cost): see `../staff-a-crew/cost-audit.md`.
