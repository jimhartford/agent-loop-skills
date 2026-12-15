# Cap items per run

| Work type | Batch size | Why |
| --- | --- | --- |
| **Build / proof-heavy** | **One unit per run** (one feature, one bug, one PR scope) | Each unit needs its own green check |
| **Triage / inbox queues** | **~3 items per run** (tune per domain) | Depth over shallow breadth |

Wide batches → summaries and vanished edge cases. Raise limits only after N clean runs at the current cap.

**Skill line:** “At most N items this run; queue the rest.”