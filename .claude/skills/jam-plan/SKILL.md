---
name: jam-plan
description: Plan the jam game or a new feature — lock the one-sentence concept, the 1-2 core mechanics, the juice list, the art STYLE line and the events contract, then break work into lane tasks in TASKS.md. Use at kickoff, when the theme is announced, or before starting any feature that isn't already a task.
---

# Jam plan

Uses the `gamedev:game-jam` skill for scoping and `gamedev:game-feel` for the juice list.
The output is written to the repo, not just said in chat — the other agents only see the repo.

## Kickoff (concept not yet in JAM.md)
1. Run `/jam-sync`. Ask for the theme if JAM.md doesn't have it.
2. Pitch ~8 ideas fast, each as *"You [verb] to [goal] while [constraint]."* Every idea must be
   a **sprite game with 1–2 mechanics** whose fun is amplified by visual effects. Reject anything
   needing levels, dialogue, inventories, multiplayer or physics puzzles. Don't recreate an
   existing game.
3. After the user picks: fill JAM.md — concept, core loop, win/lose, juice list (event → effect →
   lane), STYLE line for image prompts, stretch list.
4. Write the **events contract** — the list of event names and payloads gameplay will emit
   (e.g. `player:jump {x,y}`, `enemy:hit {x,y,dmg}`, `game:over {score}`). This goes in
   `src/core/events.js` as an exported frozen `EVENTS` object plus the tiny bus. It lets lane B
   (juice) and lane C (UI/audio) build in parallel with lane A (gameplay).
5. Break into tasks in TASKS.md, each ≤90 min, tagged A/B/C, ordered so the loop is playable with
   primitives first. Log the concept in DECISIONS.md.
6. Show the user the diff and ask before committing (then use `/jam-ship`).

## Feature planning (concept already locked)
1. `/jam-sync`, then check the feature against the pillars in CLAUDE.md. If it's a new mechanic,
   say so plainly and suggest the juice version instead.
2. Write a 5-line mini-spec in the task row's PR description or TASKS.md: goal, files touched
   (must be inside the lane), events used/added, done-when, how to test.
3. If it needs a new event, the contract change goes in its own small PR first.
