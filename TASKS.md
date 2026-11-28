# TASKS.md — task board (lead: Danish)

Claim a task by putting your name in **Owner** and setting **Status** to `doing`, then commit
and push that change *before* you start coding (so the other agents see it).
Status: `todo` → `doing` → `review` (PR open) → `done` (merged to main).
Each task gets a scope card in `tasks/` via `/jam-plan` before code. Pick tasks **top to bottom
within your lane**: the order is the priority.

Lanes: **A** Gameplay (Danish, also lead) · **B** Juice/VFX (Fanturu) · **C** Art/Audio/UI/SDK/Ship (**no owner yet**)

## Where we are (Sat 28 Nov, 16:30 KL)
- The whole game works on `main`: 3 rounds (Slime → Zombie → Witch), Perfect Dodge, Skill, phases,
  Rise Again, Blink, puddles, victory/death/restart, HUD, banners, end screens, juice, beeps,
  placeholder art drawn in code. `node scripts/sim-test.mjs` = 10/10.
- **Biggest risks:** (1) nothing has been tested on GamePix yet, (2) lane C has no owner,
  (3) no human has play-tested the balance.

## Milestones (KL time) — a milestone is done only when its exit check passes on `main`
| When | Milestone | Exit check |
|---|---|---|
| **Sat 18:00** | **M1 Live on GamePix (draft)** | current `main` zipped and uploaded as a GamePix draft; plays in the GamePix iframe: keys work after one click, pause on tab switch, no console errors |
| **Sat 21:00** | **M2 Feels good** | all 3 teammates have played; tuning pass 1 merged; each of us beats the Slime within 3 tries and calls the Witch "hard but fair"; first real sprites in |
| **Sat 24:00** | **M3 Looks like the game** | all sprites + arena background + phase-2 looks in; post FX in; readable on the real background; real sounds started |
| **Sun 08:00** | **M4 Polish + stretch** | icon, cover, sounds, music, how-to text done; stretch #1 (endless) only if M1–M3 are done |
| **Sun 10:30** | **Feature freeze** | after this only crash / soft-lock fixes |
| **Sun 11:00** | **Final upload** | final build uploaded, played once on GamePix by someone who didn't build it |
| **Sun 12:00** | **M5 Submitted** | submitted to the jam, visible on the jam page (deadline 13:00) |

## Rules for everyone (lead)
1. `node scripts/sim-test.mjs` and `node scripts/check.mjs` pass before every merge. A red sim-test blocks the merge.
2. Every PR gets one review by another lane (the lead reviews within 30 min if no one else can).
3. Improve existing files; don't rebuild. Stay in your lane's files; ask through *Requests* below.
4. A task that runs over its milestone by 1 hour gets cut or simplified: tell the lead, log it in the JAM.md cut log.
5. **If lane C still has no owner at 17:00**, the lead takes C1 (GamePix) and C2 (sprites); lane B keeps B tasks.

## Board — open work, in priority order per lane
| # | Task | Lane | Owner | Milestone | Status | Done when |
|---|------|------|-------|-----------|--------|-----------|
| C1 | **GamePix: `assets/manifest.json` stub + SDK adapter (`src/sdk/gamepix.js`, read the GamePix SDK docs, no invented calls) + draft upload with `/jam-publish`** (was #3, #4) | C | | M1 | todo | M1 exit check passes; publisher must use the registered email and authorise the `xsolla` MCP via `/mcp` |
| C2 | Sprites batch 1: player, slime, zombie, witch, bubble, magic ball, potion, puddle (request below) (was #19) | C | Danish | M2 | doing | in `assets/sprites/` + manifest; the game shows them instead of placeholders |
| C3 | Arena background `arena.floor` 480×270 (request below) | C | | M3 | todo | sand lines up with `WORLD.ARENA`; crowd and gate still readable on it |
| C4 | Phase-2 sprites `mob.*.p2` | C | Danish | M3 | review | in manifest; B1 swaps them in |
| C5 | Real sounds + one music loop (was #22); keep `src/ui/audio.js` API, swap beeps for files | C | | M4 | todo | every row of 04 §8 has a sound; M mutes; no autoplay errors |
| C6 | Icon 256² + cover 1360×850 (was #23), from gameplay with real sprites | C | | M4 | todo | files in `assets/store/`, under size limits |
| C7 | HUD/screens polish (was #15, #16): "click to play" focus prompt for the iframe, how-to on title, check at 960×540 and phone width | C | | M4 | todo | readable at every size; focus prompt appears until first click |
| C8 | Final publish + submit (`/jam-publish`) | C | | M5 | todo | submitted; visible on the jam page |
| B0 | Post pass: chroma, vignette, flash, desaturate (was #20) | B | Fanturu | M3 | done | perfect dodge and death look distinct; flash ≤ 3 Hz |
| B1 | Phase-2 look: swap to `<sprite>.p2` when `mob.phase >= 2`, tint fallback | B | Fanturu | M3 | done | slime/zombie/witch look different after the roar |
| B2 | Sprite animations from manifest `anims` (idle, move, telegraph, attack, recover, stagger, roar, dead) with placeholder fallback | B | Fanturu | M3 | done | animated where frames exist, static otherwise |
| B3 | Readability pass on the real arena background: telegraph contrast, shadows, float-text size | B | | M3 | todo | each telegraph is clear in a screenshot at 1× |
| B4 | Performance: 60 fps on a mid laptop, particle cap respected, no per-frame allocations | B | Fanturu | M4 | done | 3-minute run without drops in the Performance panel |
| A1 | **Lead:** review PRs, keep `main` green, run `/jam-test` on `main` at every milestone | A | Danish | all | doing | each milestone's exit check signed off in DECISIONS.md |
| A2 | Fairness audit + sim check: every tell ≥ 0.35 s and recover ≥ 0.35 s at every level; a scripted perfect-dodge bot clears all 3 rounds without damage | A | Danish | M2 | done | new sim-test check passes |
| A3 | Tuning pass 1 from the 3 playtests (`src/game/tuning.js`, `mobs/defs.js`) | A | | M2 | todo | numbers changed + reasons logged in DECISIONS.md |
| A4 | Rounded arena corners: movement, mob spawn and Blink spots respect a stadium-shaped floor (radius 32) | A | Danish | M3 | done | nobody stands in a corner the arena art shows as wall |
| A5 | GamePix texts: title check, description (100–500 chars), how-to-play, tags incl. `vibe-coded` | A | | M4 | todo | text in `docs/store-page.md`, handed to C8 |
| A6 | Stretch 1: endless mode after CHAMPION (rounds loop with `level + 1`) | A | | M4 | todo | only if M1–M3 done; sim-test covers level 1 |
| A7 | Tuning pass 2 + bug bash with everyone | A | | Sun 10:30 | todo | no crash or soft-lock in 3 full runs each |

Cut order if we run late (first to go first): A6 endless → B2 animations (keep static sprites) → C4 phase-2 sprites (tint fallback stays) → C5 music (keep beeps) → B4 perf polish. **Never cut:** C1, C6, C8, A2.

## Done
1 concept + events · 5 core · 6 skeleton · 7 player · 8 resolver · 9 mob AI + Slime · 9b Zombie + Witch ·
10 rounds/victory · 24a sim-test · 11 stage/views · 12 telegraph/projectile/hazard views · 12b gate + crowd ·
13 particles/text/camera · 14 juice table · skeleton HUD/screens/audio (base for C5, C7).
PRs #1–#19.

## Requests to other lanes
- _(from → to (time): what you need)_
- A/C -> B (Sat 17:50): **bug, p2 art is tinted orange.** On `mob:phase`, `src/fx/juice.js` (~line 138) calls `mobView()?.setGlow(hexNum(J.phaseGlow))`, but the swap to `<sprite>.p2` only happens a frame later in `MobView._applyPhase`, so `hasP2Art` is still false, the glow is set, and it multiplies over the p2 sprite (teal slime turns dark green). Fix: in `MobView.setGlow`, treat a mob whose `<sprite>.p2` texture exists as p2 already (`hasTexture(scene, `${spriteKey}.p2`)`), or clear the glow inside `_applyPhase` after `swapSheet`. Check with `__jam.fx.scene.children.list` (find `mob.slime.p2`, read `tintTopLeft`: should be 16777215).
- A → C (Sat 16:20): **arena background** in the STYLE line, from the team's reference (stone colosseum, 3/4 top-down, stepped stands, portcullis gate top-centre, red banners, torches/braziers, sand floor with pebbles and grass tufts). Key `arena.floor`, one image **480×270**, no magenta (it's the full background). It must line up with gameplay:
  - walkable sand = `WORLD.ARENA` in `src/core/config.js`: **x 24–456, y 56–250**, corners rounded with radius ~32 px (stadium shape, not a full oval);
  - top 56 px: wall + stands (Fanturu's crowd sprites sit there, keep a calm area for them) with the gate centred at x 240;
  - sides 24 px and bottom 20 px: thin walls only, so the floor stays big;
  - no characters, no text, no dark shadows on the sand (telegraphs are drawn on it and must stay readable).
  Generate at a larger size if needed, then downscale with nearest-neighbour to 480×270. Lane A will make movement respect the rounded corners.
- A → C (Sat 16:15): **sprites in the new STYLE (JAM.md)**, task 19. Generate with `node scripts/gen-image.mjs` (STYLE line first in every prompt; no game/boss names), key out the magenta, save to `assets/sprites/`, list each in `assets/manifest.json` (`03-types-and-data.md` format). **One static image per key is enough to start**: views swap the code-drawn placeholder for any key that exists, animations can come later.
  | Key | Size | Subject (original, one story detail) |
  |---|---|---|
  | `player` | 24×24 | small gladiator: round shield, short sword, crested helmet |
  | `mob.slime` | 48×40 | glossy green jelly blob, bubbles + a swallowed rusty sword inside |
  | `mob.slime.p2` | 48×40 | same slime enraged: angry eyes, spiky jelly ridges, darker green |
  | `mob.zombie` | 40×48 | hunched undead gladiator: torn armour, broken helmet, arms forward |
  | `mob.zombie.p2` | 40×48 | risen zombie: ribs showing, glowing green eyes, faster pose |
  | `mob.witch` | 40×52 | hovering witch: crooked hat, potion belt, purple robe |
  | `mob.witch.p2` | 40×52 | enraged witch: glowing eyes, magic swirling around her |
  | `projectile.bubble` / `projectile.magicBall` / `projectile.potion` | 12×12 | slime bubble / purple magic orb / green potion bottle |
  | `hazard.puddle` | 96×48 | bubbling purple puddle, top-down ellipse |
  | icon / cover | 256² / 1360×850 | task 23, from a gameplay screenshot + title "DIE ONCE" |
  Until `assets/manifest.json` exists even as `{"sprites":{},"audio":{}}`, every page load logs a 404.
