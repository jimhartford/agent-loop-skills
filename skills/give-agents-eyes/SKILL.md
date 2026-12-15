---
name: give-agents-eyes
description: >-
  Build verification paths so agents can observe software behavior, not only
  read code. Use when agents sound plausible but are wrong, or humans are the
  only feedback channel.
---

# Give agents eyes

## Idea

Reading the repo is not the same as observing behavior. Without executable verification, the engineer becomes the agent's sensory system and throughput collapses.

## When to use

- Fixes look reasonable in diff but break in production.
- Agents cannot run the app, tests, or captures you already trust.
- You want autonomous retry loops that learn from reality.

## Process

1. **Pick a high-churn feature or bug class** the agent often touches.
2. **Specify evidence before the fix** — what would convince a skeptical engineer? Write that as the green check (`design-agent-loop/green-check-template.md`).
3. **Build one verification path:**
   - Launch app or service
   - Reach the feature (CLI > long click-path docs)
   - Capture artifact (test output, trace, screenshot, video)
4. **Unfamiliar-agent test:** someone (or a fresh session) follows only the path docs; note gaps.
5. **Match spectrum to product:** compilers use fixtures; distributed systems need staging traffic and observability—document what remains human-judgment.
6. **Receipts:** agent returns artifacts engineers can judge faster than a giant diff.

## Formal / deep checks (optional)

For state-heavy flows or subtle algorithms, consider property tests, model checkers, or proof assistants—layer on top of harness and loop, not instead of them.

## Helpers

- `verification-path-template.md` — one-page runbook for agents

## Return

Verification runbook, example successful artifact, list of tools to add to harness, and known gaps still requiring human eyes.