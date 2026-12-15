# Green check template

Write this **before** the agent changes production code.

```markdown
## Task
<one sentence>

## Green means
<observable condition a skeptic can verify without trusting the agent>

## Red means (pick at least one)
- <command/test that must fail before fix / pass after>
- <artifact: trace, screenshot, log snippet with expected metric>

## Anti-green (does NOT count)
- Agent assertion that work is done
- Tests that already passed before the change
- Lint clean with no behavioral claim

## Commands / tools needed
1. ...
2. ...

## Watched fail once
- [ ] Ran check before fix; saw expected failure: <paste or link>

## Evidence to attach on success
- [ ] <file path, CI link, trace, screenshot>
```

**Spec test:** if you cannot fill "Red means," you do not understand the task yet.