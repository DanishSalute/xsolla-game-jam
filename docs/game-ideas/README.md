# Game ideas — Xsolla Game Jam (28-29 Nov 2026)

Pitch docs for choosing the game. Nothing here is locked yet: the chosen concept goes into `JAM.md` (via `/jam-plan`) and a line in `DECISIONS.md`.

| File | What |
|---|---|
| [00-engine-and-gamepix-check.md](00-engine-and-gamepix-check.md) | Can we use LÖVE2D / an easy 2D framework on GamePix? |
| [01-idea-terraria-like-sandbox.md](01-idea-terraria-like-sandbox.md) | Mine / build / fight sandbox — critique and a distilled "Dig Down" version |
| [02-idea-realtime-creature-duel.md](02-idea-realtime-creature-duel.md) | Real-time GBA-style creature battle — enhanced with Perfect Dodge |
| [03-alternative-ideas.md](03-alternative-ideas.md) | Two other small ideas: Chain Dash, Parry Lantern |
| [pitches/](pitches/) | **Each teammate's own pitch** — copy `pitches/_pitch-template.md` to `pitches/<your-name>.md` (CONTRACT.md §4) |

## Short answers

- **Engine:** LÖVE2D is **not** allowed — the jam only allows three.js, Godot or Unity. GamePix would host it, but the jam rules would not. We stay on **three.js** with an orthographic camera and sprite quads, which works as a simple 2D engine and is already set up in the repo.
- **Terraria-like:** too many systems for one day (6-7 mechanics). Only viable as the cut-down "Dig Down".
- **Real-time creature battle:** the best fit, once potions and extra skills are cut and the dodge becomes the source of power.

## Scorecard (1 = bad, 5 = great)

| Idea | Fits 1 day | Juice potential | Readable in 10 s | Skill depth | Build risk (5 = low) | Total |
|---|---|---|---|---|---|---|
| Terraria sandbox (as pitched) | 1 | 4 | 2 | 4 | 1 | 12 |
| 01 "Dig Down" (distilled) | 3 | 4 | 4 | 3 | 3 | 17 |
| **02 Creature duel + Perfect Dodge** | **4** | **5** | **5** | **5** | **4** | **23** |
| 03A Chain Dash | 5 | 5 | 5 | 3 | 5 | 23 |
| 03B Parry Lantern | 5 | 4 | 4 | 4 | 5 | 22 |

## Recommendation

Build **02 — real-time creature duel with Perfect Dodge**:

> You **dodge at the last moment** to **charge a finishing skill** while **a wild creature throws faster and faster attacks at you**.

- Mechanic 1: Dodge (a perfect dodge gives slow-mo + 1 Focus).
- Mechanic 2: Strike, and spend 3 Focus on a big Skill.
- No potions, no inventory, one arena, 4-5 creatures built from 3 shared attack types.

It ties for top score with Chain Dash, but it answers the brief better: it is skill-based, it keeps the creature-battle charm the team wanted, and every key moment has a big juice hook. **Chain Dash is the fallback** if by Saturday evening the dodge timing does not feel good with placeholder boxes.

Original creatures and names only: "GBA creature battle" is a style, not a copy of any existing game.

## Next step

Run `/jam-plan` with the chosen idea to fill the concept, core loop, juice list and art style in `JAM.md`.
