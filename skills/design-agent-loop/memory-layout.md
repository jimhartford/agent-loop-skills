# Memory layout

Where working memory lives, so an agent in a multi-repo workspace never has to guess. The trust rules for what goes in it are in `../encode-agent-lessons/memory-hygiene.md`.

## One `.kata/` per repo

Working memory lives in the repo it is about: `<repo root>/.kata/`. The repo root is the git toplevel of the code being changed (`git rev-parse --show-toplevel`), never the workspace folder, a home folder, or a scratch directory. A multi-repo workspace has one `.kata/` per repo, not one for the workspace.

```text
<repo root>/.kata/
  progress.md        task state and handoff (PROGRESS-template.md); one file per
                     concurrent task: progress-<task id>.md
  run-memory.md      one entry per autonomous run (../run-autonomous-loop/run-memory-template.md)
  rules.md           ledger of that template's Candidate rules table: status
                     (candidate, proposed, graduated, demoted, retired), evidence,
                     review date. No tool loads it: a graduated rule's text is encoded
                     where it reloads every run (a check, AGENTS.md, a skill; see
                     ../encode-agent-lessons/lesson-encoding-order.md) and linked here
  specs/<slug>.md    clarify-spec specs, with their sign-off
  acceptance/round-<n>.md
                     fresh checker reports (acceptance-check-template.md); the
                     newest one is the user-facing acceptance gate
  acceptance/evidence/round-<n>/
                     the checker's screenshots and logs, cited by that round
  run-log.jsonl      every local check run, logged as it happens by
                     scripts/collect-run-record.mjs --exec and check-spec.mjs --run
```

## Provenance on every entry

Each entry records the repo and commit it came from, plus its source and last-checked date (`../encode-agent-lessons/memory-hygiene.md`), for example `repo: acme/api @ 3f2c1ab · source: src/billing.ts:42 · checked: 2026-12-15`. `scripts/check-kata-memory.mjs --root <repo>` checks it: a stamp on every file (on every `## ` entry in run memory), a commit that exists, and no progress file older than the last code commit. A fact from repo A never steers work in repo B until it is re-checked in B and recorded there with B's commit.

## Work that spans repos

One coordinating note, kept as the progress file in the `.kata/` of the repo that owns the outcome: the repo whose checks decide "done". If no repo clearly owns it, use the repo where the final check runs and say so in the note. The note links to each other repo's `.kata/` files and names the commit it last read; it does not copy their facts. The other repos' progress files link back to it.

## Commit or ignore

The team's choice; state it in the repo's `AGENTS.md` or README. Default:

- **Commit** everything in `.kata/`: specs, acceptance rounds and their evidence, progress, run memory, `run-log.jsonl`, and rules.md. They are the run's audit record, reviewed and versioned like code; `scripts/check-kata-memory.mjs --done` fails when progress or the run log is missing or not committed. Specs hold the owner's exact ask and facts derived from the conversation; in a public repo, review that text before committing.

Every pass or fail claim in progress or run memory must name evidence: a CI run URL, a commit SHA, or a path to committed command output—not bare pass, ok, or green (`scripts/check-kata-memory.mjs` flags missing links).
Don't gitignore anything under `.kata/`.

Never put secrets or credentials in `.kata/`, committed or not.
