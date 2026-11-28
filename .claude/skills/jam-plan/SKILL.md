---
name: jam-plan
description: Plan the jam game or one task. Kickoff mode locks the concept, core loop, juice list, STYLE line and events contract and breaks work into lane tasks. Feature mode writes a scope card (tasks/<N>-<slug>.md) — goal, exact files, events, done-when and ≤5 UI/UX test steps — that every later stage reads instead of the codebase. Use at kickoff, when the theme drops, or before any task that has no card.
---

# Jam plan

Uses `gamedev:game-jam` (scope) and `gamedev:game-feel` (juice). Output goes in the repo — the
other agents only see the repo.

## Kickoff (JAM.md concept still TBD)
1. `/jam-sync`. Ask for the theme if JAM.md lacks it.
2. Pitch ~8 ideas, one line each: *"You [verb] to [goal] while [constraint]."* Each = sprite game,
   1–2 mechanics, fun amplified by effects. Reject levels, dialogue, inventories, multiplayer,
   physics puzzles, recreations of existing games.
3. After the user picks: fill JAM.md (concept, loop, win/lose, juice list event→effect→lane,
   STYLE line, stretch list).
4. Events contract in `src/core/events.js`: frozen `EVENTS` object + tiny bus, names like
   `enemy:hit {x,y,dmg}`. Lanes B and C build against it in parallel with A.
5. TASKS.md rows (≤90 min each, A/B/C, playable-with-primitives first). Log concept in DECISIONS.md.
6. Show the diff; ask before committing (`/jam-ship`).

## Feature mode → scope card (the token saver)
1. Check against CLAUDE.md pillars. New mechanic? Say so; offer the juice version.
2. Locate, don't explore: Grep for the 1–3 symbols the task hooks into. Read only hits.
3. Copy `tasks/_card-template.md` to `tasks/<N>-<slug>.md` and fill it:
   - `Files` = every file the task may touch, all in **one lane** (+ `src/core/config.js` allowed).
     Two lanes → split into two cards.
   - `Reads` ≤3 files. `Out of scope` names the tempting extra.
   - `Test` ≤5 steps, each `action → expected`, observable in the browser (console, DOM text,
     `window.__jam` state, or a visual). UI/input tasks include one phone-width step.
   - New event → separate contract card first.
4. Add/point the TASKS.md row at the card. Show the card (it is short); **wait for the user's OK.**
5. Append Log: `plan: ok <date time>`.
