# Usage leak patterns

| # | Leak | Fix |
| --- | --- | --- |
| 1 | Recurring routines on the chatty front-door agent | Dedicated routine agent with fresh thread |
| 2 | Chat never reset; state only in thread | File/board state then reset or duplicate session |
| 3 | Fast clock finding nothing | Slow schedule or event trigger |
| 4 | Full run without pre-check | `no-change-precheck-template.md` |
| 5 | Bots messaging bots in loops | Board handoffs; max 2 rounds without progress |
| 6 | Broad listeners / vague asks | Narrow triggers; IDs not names |
| 7 | Model reasons through bulk data | Script once; model reads summary |
| 8 | Extra agents that should be skills | `write-agent-skill`; audit archived schedules |
| 9 | Double run (ping mid-routine; test = real) | No messages during run; safe test inputs |
| 10 | Frontier model makes repeated small decisions (which tool next, is this relevant, did it pass, is it done) | Sort one real transcript: exact rules and same-answer-every-time steps become code; picking from known answers can go to a cheap classifier that escalates unsure cases to a stronger model, then a human; irreversible steps stay with a human |

**Decision routing:** when a cheaper classifier handles routine decisions, set its confidence bar **per action** by how costly a mistake is to undo, from a shadow run where it labels while the current path decides, compared by confidence band. Pin the classifier version once tuned, log each decision (confidence, bar, which layer answered, outcome) as a labeled set, and treat criteria changes like code changes. Confidence never unlocks an irreversible step.

**Tool order:** connector → script → browser (screenshots/clicks are expensive).

**Group chats:** only the named owner should answer; avoid @everyone wake storms.