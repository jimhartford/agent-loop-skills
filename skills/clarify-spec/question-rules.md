# Question rules

A question earns its place only when the owner is the only source of the answer **and** the answer changes the spec.

## Derive before asking

- Look first in the repo (code, configs, tests, CI), docs and READMEs, tickets or PRs linked from the ask, and earlier conversation.
- List every place you looked under Sources checked, including the ones that had nothing. The "not derivable" note on each question names them.
- If a source answers a field, record `[derived: path:line]` or `[derived: conversation]` and don't ask.
- A derivation needs a concrete citation. "Probably", "the usual", or "the code suggests" with no file and line is an assumption: leave the field blank and ask.
- If sources disagree, don't pick one. Cite both in the question and ask which wins.

## Worth asking

- It resolves one blank field: one question per field.
- Different answers would change a requirement, a check, or the scope. Say what it changes.
- You looked and couldn't derive it, and the note says where.

## Not worth asking

- Anything the ask states or a source answers.
- Preferences that change nothing testable. Drop the field instead.
- How to build it. That is a working hypothesis and stays with the agent.
- Compound questions. Split them, one field each.

## Format

`- Q1 [Field] Question? What it changes. — not derivable: where you looked`

`[Field]` matches a Facts line tagged `[blank: Q1]`.

## Batching

- Send all open questions in one message, numbered, the most consequential first.
- Offer the options when the field has a small known set ("one month, any range, or all invoices?"). Don't pre-select one.
- If answers open new fields, gather context for them first, then send a second batch.

## Answers

- **Clear answer:** tag the value `[answer: Qn]`.
- **"You decide":** choose a value, tag it `[delegated: Qn]`, and list it on the Sign-off line `Delegated shown: Qn = value` so the owner sees it before approving. Never apply it silently.
- **"I don't know" or no reply:** the field stays `[blank: Qn]` and blocks sign-off. Offer to drop the field or move it to Out of scope; that is the owner's call.
- **An answer that contradicts the ask or a derived fact:** quote both and ask which wins.
