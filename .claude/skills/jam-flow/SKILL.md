---
name: jam-flow
description: Run one task end to end through the gated pipeline plan → build → test (UI/UX) → review → ship (commit/PR), resuming at whatever stage the task's scope card log says it reached. Token-efficient by design — every stage reads only the scope card and the diff. Use when the user says "do task N", "next task", "flow", or wants the whole pipeline.
---

# Jam flow (orchestrator)

One task = one scope card `tasks/<N>-<slug>.md` = one branch = one PR. The card is the hand-off
between stages and between sessions: each stage appends one Log line, so nobody re-derives state.

## Stages and gates
| # | Skill | Gate to pass before the next stage |
|---|---|---|
| 1 | `/jam-plan` (feature mode) | Card exists, `Files` all in one lane, ≤5 test steps. **User approves card.** |
| 2 | `/jam-build` | Done-when met; `node scripts/check.mjs` PASS |
| 3 | `/jam-test` | Log: `test: PASS @<diff-id>` |
| 4 | `/jam-review` | Log: `review: 0🔴 @<diff-id>` |
| 5 | `/jam-ship` | **User OKs push.** PR merged, TASKS.md `done` |

## Run
1. Find the card (task number from the user or TASKS.md). Read it. The last Log line tells you the
   stage to resume at. No card → stage 1.
2. Run the stage's skill. After it, print one status line: `#N stage→next: <verdict>`.
3. FAIL loops: test/review FAIL → `/jam-build` fixes **only the listed items** → re-run only the
   failed test steps / re-review only the changed hunks. Max 2 loops; then stop and offer the user
   a cut (move to Stretch in JAM.md) or a smaller done-when.
4. `diff-id` mismatch (code changed after test/review) → re-run that stage for the changed files only.

## Token rules (all stages)
- Caveman voice in chat (plugin is on). Repo files, commits and PRs stay normal prose.
- Read: card → files in `Reads`/`Files` → nothing else unless a step fails. Grep before Read,
  Read with offset/limit for files >150 lines.
- Shell output: `| tail -20` on anything noisy. `git log --oneline -10` max.
- Browser: text tools (`read_console_messages`, `find`, `javascript_tool`) before screenshots.
- No subagents for 1–3 file tasks. Never `cavecrew-*` agents (they ask for haiku, which the jam key lacks).
- Feature freeze (Sun 10:30 KL) → only crash/soft-lock cards may enter stage 2.
