# AGENTS.md ladder sync

Keeps the ladder (`engineering-ladder.md`) in the project's root `AGENTS.md` between markers, without touching anything else. Prefer the script, `scripts/ensure-agents-ladder.mjs` in this skill's folder, run with `node` from anywhere inside the project: without `--root` it uses the git repo containing the working directory, and refuses outside a git repo (`--check` exits 1 if a write is due; `--dry-run` reports without writing). Adding the block for the first time is the owner's choice: run it by hand or with `/sync-ladder`.

**Multi-repo workspaces:** add `--all-roots` to sync every git repo under the working directory (or `--root <dir>`), including that directory if it is a repo. It looks two levels down by default (`--depth <n>` to change), prints one line per repo, and skips `node_modules`, dot-folders, submodule checkouts inside a repo, and links that resolve outside the root. Each repo gets the same rules, opt-out marker, and symlink check as a single run; `--check` exits 1 if any repo needs a write. Use it in Claude Code and Gemini CLI, whose hooks see only one project folder; the Cursor hook already covers every git workspace root.

Without a script runner, apply the same rules by hand:

| `AGENTS.md` state | Action |
| --- | --- |
| Missing | Create it: `# AGENTS.md`, one line of intro, then the block |
| Contains `<!-- kata:ladder:off -->` | Nothing (owner opted out) |
| Ladder table already present without markers | Nothing |
| No block | Append the block at the end; leave other content as is |
| Block differs from the current ladder | Replace only the text between the markers |
| Block matches | Nothing |
| Begin marker without an end marker | Nothing; report it so the owner fixes it by hand |

Block: `<!-- kata:ladder:begin sha256=<first 12 hex of the body's sha256> -->`, a one-line "managed by kata" comment, the ladder with its `#` heading demoted to `##`, then `<!-- kata:ladder:end -->`. Keep the file's line endings. Write only `<project root>/AGENTS.md`, never through a symlink that leaves the root.

Automatic runs: a session-start hook runs the script in Claude Code, Gemini CLI, and Cursor, only in a git repository root, and only **refreshes a block that is already there**. It never creates `AGENTS.md` or adds a block, and stays silent when there is none. Opt out per project with the off marker, or everywhere (hooks and manual runs) with `KATA_NO_AGENTS_LADDER=1`.
