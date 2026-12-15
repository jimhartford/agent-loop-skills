# Symptom → missing harness piece

Platform-neutral. Hooks / session-start injections are one way to load context (e.g. in Cursor, Claude Code, or similar).

## Harness and loop

| Symptom | Likely missing piece |
| --- | --- |
| Slow orientation every turn | Session-start context + on-disk **PROGRESS** (see `PROGRESS-template.md`) |
| Builds on a broken app | **Known-good start** command that fails loudly before feature work (`verification-path-template.md`) |
| Claims done; features still broken | Explicit **feature list**; pass marks only via **scripts**, not model self-grade |
| Hard items disappear from the list | **Protected scope list** the agent cannot drop or narrow without human |
| Tests edited to pass | **Write guard** on test files (harness permission or CI policy) |
| Checker approves everything | **Calibrated checker** with mediocre vs good examples (`../review-agent-systems/checker-calibration.md`) |
| Gate blocks good work | **Log-only** gate rollout first; tune config from logs (`autonomy-rungs.md`) |
| Many near-identical failures bury the distinct ones | Group failures by **kind** (step, component, error shape) instead of reading each; assign one worker per kind; a loud kind can hide quieter ones, so rerun after every fix |
| Tests green, but real behaviour disagrees | **Reference oracle**: compare against the old system, replayed real requests, or a checked sample on the same inputs (`verification-path-template.md`) |
| Failure cause unclear, or agent asked what it remembers | Reconstruct the run from its **trace**: contract loaded, input artifacts and versions, action requested vs actually executed, evidence for each transition, why it stopped. Find the layer that owns the broken invariant (harness, loop, graph) before changing the prompt |

## Crew and memory

See `staff-a-crew` and `encode-agent-lessons`.

| Symptom | Likely missing piece |
| --- | --- |
| Half-built work at run end | **One unit per run** with its own proof (`../staff-a-crew/run-batch-limits.md`) |
| Front door does specialist work itself | Front-door **anti-job** ("never do specialist work"); route the task back (`../staff-a-crew/crew-sheet-template.md`) |
| Two agents answer the same request | **One owner per job/stage**; everyone else stays silent (`../staff-a-crew/crew-sheet-template.md`, Routing) |
| Specialists message the human directly | **One front door**; specialists report to it and post on the board (`../staff-a-crew/SKILL.md`) |
| Approval requests arrive piecemeal all day | Front door **batches approvals** into one list (`../staff-a-crew/operating-guardrails.md`) |
| Agent answers confidently, but stored rules or memories disagree | **Contradiction log**: both sides quoted verbatim with their assumptions, originals kept, human decides (`../encode-agent-lessons/memory-hygiene.md`) |
| Crew keeps growing | **Smallest crew** rule; retire idle seats nobody would miss at periodic review (`../staff-a-crew/SKILL.md`) |
