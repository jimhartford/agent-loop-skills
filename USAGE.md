# Usage example: design-agent-loop

One end-to-end run of `design-agent-loop`, from the request to the returned design. It follows that skill's Process steps and Return section.

## Scenario

A coding agent keeps trying to fix a flaky end-to-end test, `checkout.spec.ts`. It changes a selector or adds a wait, says the fix "should pass", and the test fails again on the next CI run.

## What you type (Cursor)

There is no slash command for this skill (kata's commands are `/review-loop`, which loads `review-agent-systems`, and `/sync-ladder`). A plain trigger phrase is enough:

```text
Our agent keeps retrying fixes for the flaky checkout.spec.ts test and says it "should pass", but CI fails again. Use the design-agent-loop skill to design a loop for this.
```

The phrase matches the skill's description ("retries spin, proof is weak"). Naming the skill is optional but makes the match explicit.

## What the agent does

1. **Symptom → ladder.** It places the work at Level 2: the agent reports "should pass" with no falsifiable check, which is the ladder's typical break for that level.
2. **Known-good start.** It proposes the command that proves the workspace is healthy before any fix, and states that if this fails, fixing it is the run's only job.
3. **Green check first.** Using `green-check-template.md`, it writes a check that fails before the fix, runs without a human, and lives outside the agent's write scope. It notes that the pre-fix failure should be watched once.
4. **Harness.** It lists the smallest tools for that check and a `.kata/progress.md` for disk memory, plus harness-enforced turn caps.
5. **Verification paths.** It writes a short runbook for exercising checkout.
6. **Loop feedback and exits.** It picks the EXPECTED / SAW / FENCE / DEAD ENDS shape and the stop rules from `loop-exits.md`: same failure twice, stall, or turn cap.
7. **Graph last.** It keeps one loop, because a single flaky test does not split into separately checkable parts.
8. **Gates + rungs.** It marks merging or changing CI as gated and sets the autonomy rung.

## What the output looks like (excerpt)

```markdown
**Ladder level:** 2 (harness: memory + walls). The agent reports "should pass" with no falsifiable check.

**Known-good start:** `npm ci && npm run build` (exit 0 = proceed; non-zero = stop, that fix is the only job)

**Green check**
- Task: make checkout.spec.ts pass consistently.
- Green means: `npx playwright test checkout.spec.ts --repeat-each=20` exits 0 (20/20 runs pass).
- Red means: any of the 20 runs fails.
- Anti-green: agent says "should pass"; a single run that passed before the change.
- Check location: CI job, not editable by the fixing agent.
- Watched fail once: [ ] pre-fix failure captured.

**Harness:** shell, Playwright, git, `.kata/progress.md`, turn cap of 5 enforced by the harness.

**Loop feedback:** each failed attempt records EXPECTED / SAW / FENCE / DEAD ENDS.
**Exits:** green → freeze and receipt; same failure twice → stop that approach, then reframe, try a new approach within budget, or escalate with `.kata/progress.md`; no change across an attempt (stall) → stop and escalate with `.kata/progress.md` (see `loop-exits.md`); turn cap hit → stop with the smallest next experiment.

**Graph:** not used; one sequential fix, no clean split.

**Gates:** editing the CI check, skipping or quarantining the test, and merging need approval.
**Rung:** Draft (proposes fixes on a branch; no merge).

COMPLETED  loop design written
SENT       0
WAITING    owner approval of the green check and the turn cap
```

The design is a proposal. The agent does not change the test, CI, or branches unless you ask.

## Other tools

The same flow works in Claude Code and Codex. Both install the same shared `skills/` directory (see [Install](./README.md#install)), so the same trigger phrase loads the same `design-agent-loop` skill. In Codex you can also call it as `$design-agent-loop`.
