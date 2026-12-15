# Trigger registry template

One row per trigger the loop proposes or owns. Keep the registry where the owner can read it; the agent may add **proposed** rows and pause rows, but only the owner moves a row to **enabled**.

| ID | Type | Match (narrow) | Action it starts | Created by / reason | Source evidence (runs) | Owner | Scope | Budget per run / per period | Cooldown / dedupe key | Mode | Review date | Last confirmed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | <type> | <filter> | <loop or step> | <agent or human>: <why> | <run IDs / links> | <named human> | <repos, paths, channels> | <cap> | <key + window> | proposed / log-only / paused / enabled | <date> | <date> |

## Trigger types

| Type | Fires on | Narrow it by |
| --- | --- | --- |
| **File change** | A watched path changes | Specific paths; ignore the loop's own writes |
| **CI status** | A check finishes pass or fail | Specific workflow, branch, or check name |
| **Schedule** | A clock | Slowest useful cadence; add a no-change pre-check (`../staff-a-crew/no-change-precheck-template.md`) |
| **Threshold breach** | A metric crosses a line | The metric, the line, and a reset rule |
| **Event** (other) | A platform event (PR, message, webhook) | Sender, label, repo, or channel |

## Rules

- **Starts log-only or paused.** A new trigger records what it *would* have started until its log shows correct matches; then the owner may enable it (`../design-agent-loop/autonomy-rungs.md`, observe first).
- **Reviewable.** Every self-created trigger logs why it was created and which runs showed the pattern. An entry with no reason or evidence is retired.
- **Dedupe.** Events with the same dedupe key inside the window start one run.
- **Cooldown.** After a run, the trigger ignores repeats for its cooldown.
- **Overlap.** If one event can match several triggers, they start one run, not one each.
- **No self-firing.** A trigger must not be fired by the loop's own output (its commits, file writes, CI runs, or messages). Map which triggers can start which; any cycle is removed.
- **Storm cap.** A per-period run cap per trigger and for the loop overall, enforced by the harness; crossing it pauses the trigger and notifies the owner.
- **Review date.** Past its review date, a trigger is flagged; if still unreviewed after the next period, it drops back to paused.
- **Model or runtime change.** Move enabled self-created triggers back to log-only until their log shows correct matches again.
- **Kill switch.** <how the owner pauses every self-created trigger at once>
