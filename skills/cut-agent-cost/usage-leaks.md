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

**Tool order:** connector → script → browser (screenshots/clicks are expensive).

**Group chats:** only the named owner should answer; avoid @everyone wake storms.