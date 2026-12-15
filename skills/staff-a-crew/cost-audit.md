# 15-minute cost audit

```markdown
## 0. Time baseline (optional, high signal)
See `prove-value-baseline.md`.

## 1. Export usage
Pull usage from your platform dashboard (export if available).
Do not share raw exports publicly—they often contain account identifiers.

## 2. Estimate re-read share
Ask: what % of tokens look like context/history vs net new work?
Tag top 3 agents or routines by wake-up count.

Judge cost **per accepted result**, not per model call: a cheaper model that needs several failed retries can cost more overall.

## 3. Routine review
For each scheduled job:
- Runs per week
- Runs that produced useful output
- Could an event replace the clock?
- Is a no-change pre-check in place?
- Cost
- Would I miss this if paused?
Classify: KEEP | SLOW DOWN | EVENT TRIGGER | ADD CHECK | RETIRE

## 4. Spend brake
Disable auto top-up or set a monthly cap; pause routines you would not miss for a week.

## 5. Measure one change
Change **one** lever (move routine bot, duplicate chat, add pre-check).
Compare weekly usage or wake-up count before/after.

## 6. Standing line for job config
Add to the job config where the platform reloads it every run (`../encode-agent-lessons/lesson-encoding-order.md`):
"If nothing material changed, stay silent. Do not start a full run."
```