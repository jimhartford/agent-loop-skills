---
name: sync-ladder
description: Add or refresh the kata engineering ladder in this project's root AGENTS.md (idempotent).
---

# Sync ladder

From the project root, run the `design-agent-loop` skill's script: `node "${CLAUDE_PLUGIN_ROOT}/skills/design-agent-loop/scripts/ensure-agents-ladder.mjs"` in Claude Code, or the same path under the kata plugin folder elsewhere. Report its one-line result.

If you can't run it, apply the rules in `skills/design-agent-loop/agents-ladder-sync.md` yourself. Never change text outside the markers.
