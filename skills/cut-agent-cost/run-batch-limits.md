# Cap items per run

Wide batches produce shallow partial work; narrow batches finish.

| Pattern | Typical outcome |
| --- | --- |
| Many items in one run | Summaries, missed edge cases |
| **~3 items per run** (adjust per domain) | Completed actions with receipts |
| Several small runs | Same throughput, better depth |

**Skill text:** “Process at most N items per run; queue the rest for the next run.”

Raise N only after N clean runs at the current cap.