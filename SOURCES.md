# Sources

Paraphrased attributions only—no article text in this repo.

| Title | Author | URL | Published / Added | Contributed |
| --- | --- | --- | --- | --- |
| Reinventing the SDLC around superintelligence | Grok | https://grok.com/news/reinvent-the-sdlc-around-superintelligence | Added 2026-12-14 | Codebase memory, verification, inverted pyramid |
| Harness, Loops, Graphs | @m4lkxx | https://x.com/m4lkxx/status/2114338456750997922 | Added 2026-12-14 | Harness → loop → graph ladder |
| Stop Chatting… Staffing a Crew | @fleyta88 | https://x.com/fleyta88/status/2129530751725064296 | Added 2026-12-14 | Crew sheet, skills before schedules, handoffs |
| 6 Bots, Smaller Bill | @m4lkxx | https://x.com/m4lkxx/status/2115775972536434946 | Added 2026-12-14 | Cost leaks, board, autonomy rungs |
| A Day of My Week Back in 14 Days | @0xsoural | https://x.com/0xsoural/status/2129564206244470880 | 2026-12-06 | Baseline, batches, guardrails, trigger+diff |
| Loop engineering (217-repo study) | @iiiichigo_chan | https://x.com/iiiichigo_chan/status/2118397992239571196 | 2026-11-05 | Check ownership, harness caps, stall exits, verifier theater, graph-last |
| Harness Engineering ($9 vs $200) | @0xkvro | https://x.com/0xkvro/status/2131709058394530010 | 2026-12-12 | Symptom→file map, known-good start, scope/test guards, log-only gates (vendor $ figures are anecdotal single runs) |
| Grok Bot Teams (6 Real Org Charts) | @0xShoopy | https://x.com/0xshoopy/status/2130682845534228903 | 2026-12-09 | Boss that never does the work, specialist anti-jobs, one front door, batched approvals, second correction becomes a rule, crew symptom rows |
| A Small Marketing Team Costs $11,000 a Month. 6 Grok Bots Cost $30. | @coolerwave | https://x.com/coolerwave/status/2128110226737877317 | 2026-12-02 | Standards from measured results, shared reference changed only with approval, reports use only pulled numbers and flag thin samples |
| Model, Harness, You: The Three Layers of Every AI Product | @mistm1st | https://x.com/mistm1st/status/2120875195262967855 | 2026-11-12 | Prune stale rules/skills after model changes; add back only repeated stumbles |
| GrokBot Templates (13 steps) | @0xRafy | https://x.com/0xrafy/status/2106098144320582134 | 2026-10-02 | Unsourced fields stay blank and flagged, no leftover tools, originals never overwritten |
| Harness, Loops and Graphs: How to Build AI Agents That Actually Finish the Job | delost (@thedelost) | https://x.com/thedelost/status/2130631025994629299 | 2026-12-09 | Verdicts tied to artifact and input versions, selective rerun of dependents, reconcile unknown outcomes before retrying external actions, approval handoff with version and caveats, failure-case regression set and false rejections, cost per accepted result, trace-based debugging |
| Claude Second Brain 2.0 with Obsidian: The Vault That Argues Back | Nazar (@Nazik2053) | https://x.com/nazik2053/status/2128802702440178058 | 2026-12-04 | Log contradictions between stored rules or memories with verbatim quotes and assumptions instead of resolving them; last-checked dates for stored outside-world facts, skipping undated entries; check the log before answering from a rule (single-vault test, anecdotal) |
| Better Call Grok Bot: A Field Guide to Grok Agents | Hrundel75 (@Hrundel75) | https://x.com/hrundel75/status/2130632317542482015 | 2026-12-09 | Failed source check keeps last verified value with its date, continuity test from files alone, approval covers only reviewed details and is re-requested on change, approval stop tested by declining once, receipts list inputs checked and unresolved items, first scheduled run's saved output inspected, repeating routine paused until a manual rerun passes |
| The Harness Is the Machine: The Claude Opus 5.5 Engineering Manifest | damkin (@damkina7) | https://x.com/damkina7/status/2115794667706957858 | 2026-10-29 | Independent checker sees only contract, diff, and check output, not the author's reasoning; encode lessons by failure cause (missing knowledge to guide, missed edge case to regression test, clumsy tool step to dedicated tool) (completion-rate figures unsupported) |
| How to Cut Your Agent Bill by 90% With Jev Engineering and Kimi K3 | Mr. Buzzoni (@Mr_Buzzoni) | https://x.com/mr_buzzoni/status/2104783226833186920 | 2026-09-29 | Sort transcript steps into create, exact rule, pick from known answers, irreversible; confidence bar per action by cost of undo, set from a shadow run; pin and log decision routing; criteria as checkable situations with an exit that escalates (vendor speed/cost figures are vendor-reported) |
| Harness, Memory, Loops & Graphs: The Architecture of Reliable AI Agents | bubbdex (@bubbubbdex) | https://x.com/bubbubbdex/status/2129596721445454323 | 2026-12-06 | Separate requirements from working hypotheses; re-check assumptions on restart; join rule decided before parallel work; re-check assembled result after local fix; tell environment failures from behavior failures; ablation includes cases a rule must not break; approval request contents incl. consequences and recovery options |
| Cursor **pstack** plugin (related) | Lauren Tan | https://github.com/cursor/plugins/tree/main/pstack | Added 2026-12-14 | Complementary verification/statechart skills |
| **mattpocock/skills** (related) | Matt Pocock | https://github.com/mattpocock/skills | Added 2026-12-14 | Complementary course-style agent skills |
| Run an autonomous loop (original synthesis, `run-autonomous-loop`) | Jim Hartford / kata | n/a (not from a specific article) | Added 2026-12-15 | Original synthesis building on kata's existing loop and cost-guide content (v1.6.6): self-proposed triggers with a reviewable registry, retry/escalate/stop decisions, learned rules graduating after N clean runs, harness budget, human gates on irreversible steps, drift check |
| Clarify a spec (original synthesis, `clarify-spec`) | Jim Hartford / kata | n/a (not from a specific article) | Added 2026-12-15 | Original synthesis building on kata's green-check template and create-bot-from-spec's flagged blanks and fingerprint approval (v1.8.0): self-derive from repo, code, docs, and conversation before asking; zero assumptions with source tags on every value; minimal questions tied to blank fields; green-check acceptance; in/out of scope; fingerprint sign-off; dependency-free spec checker |

**Standing rules:** reload every run (rules/skills/description)—not chat memory alone (@fleyta88 vs @m4lkxx).

## How to extend

1. Add or change a skill only for an **observed failure**, not a hypothetical.
2. **Prefer editing an existing skill** over creating a new one.
3. Update this table; bump `.cursor-plugin/plugin.json` version.