# Symptom → missing harness piece

Platform-neutral. Hooks / session-start injections are one way to load context (e.g. in Cursor, Claude Code, or similar).

| Symptom | Likely missing piece |
| --- | --- |
| Slow orientation every turn | Session-start context + on-disk **PROGRESS** (see `PROGRESS-template.md`) |
| Builds on a broken app | **Known-good start** command that fails loudly before feature work (`verification-path-template.md`) |
| Claims done; features still broken | Explicit **feature list**; pass marks only via **scripts**, not model self-grade |
| Hard items disappear from the list | **Protected scope list** the agent cannot drop or narrow without human |
| Tests edited to pass | **Write guard** on test files (harness permission or CI policy) |
| Half-built work at run end | **One unit per run** with its own proof (`skills/staff-a-crew/run-batch-limits.md`) |
| Checker approves everything | **Calibrated checker** with mediocre vs good examples (`review-agent-systems/checker-calibration.md`) |
| Gate blocks good work | **Log-only** gate rollout first; tune config from logs (`autonomy-rungs.md`) |