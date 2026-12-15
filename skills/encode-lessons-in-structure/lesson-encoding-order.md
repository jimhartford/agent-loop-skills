# Lesson encoding order

When the same mistake repeats, apply fixes in this order (do not skip to chat/memory):

1. **Fix the setup** — tool, permission, missing connector, wrong routine owner
2. **Encode a check** — verify command, checklist, no-change pre-check
3. **Write a skill or rule** — general principle, not the incident story
4. **Memory last** — only stable definitions, with a **source** and review date

### General rule test

Would this instruction make sense to someone who was **not** in the incident?

- Bad: “Check banner z-index on checkout modal because March 4 bug”
- Good: “After layout changes, confirm no interactive element is covered”

### Standing rules placement

Put enduring rules wherever the platform **reloads them every run** (job description, team bot About, skills, rules files). **Never** rely solely on conversational memory that resets, duplicates, or drifts.

See **Conflicts between sources** in `SOURCES.md` (description vs memory-only products).