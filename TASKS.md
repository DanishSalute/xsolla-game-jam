# TASKS.md — task board

Claim a task by putting your name in **Owner** and setting **Status** to `doing`, then commit
and push that change *before* you start coding (so the other agents see it).
Status: `todo` → `doing` → `review` (PR open) → `done` (merged to main).

Lanes: **A** Gameplay · **B** Juice/VFX · **C** Art/Audio/UI/SDK/Ship (see CLAUDE.md)

| # | Task | Lane | Owner | Status | Branch / PR |
|---|------|------|-------|--------|-------------|
| 1 | Lock concept + events contract (`/jam-plan`) | A | Danish | done | #3 |
| 5 | Core contract: rest of `src/core/*` (types, config, clock, input, math, rng) per `docs/architecture/01-03`; `events.js` done in #1 | A | Danish | done | #4 |
| 6 | Skeleton loop + facades (`main.js`, `Game`, `Fx`, `Ui`), Phaser vendored | A | Danish | done | #5 |
| 7 | Player: move, dodge, strike, Focus | A | Danish | done | #6 |
| 8 | Health, attack instances, resolver, Perfect Dodge | A | Danish | done | #7 |
| 9 | Mob AI + slam/lunge/volley + Slime round | A | Danish | done | #8 |
| 9b | swipe/lob, hazards, Rise Again, Blink + Zombie and Witch rounds | A | Danish | review | danish/9b-zombie-witch |
| 10 | Flow, rounds, score, cheats | A | Danish | done | #9 |
| 24a | Headless sim regression test (scripts/sim-test.mjs) | A | Danish | review | danish/sim-test |
| 11 | Stage, assets, sprite, view system (placeholders) | B | Fanturu | done | #10 |
| 12 | Telegraph, projectile, hazard, shadow/z views | B | Fanturu | done | #13 |
| 12b | Arena dressing: wall, gate, crowd reactions | B | Fanturu | done | #14 |
| 13 | Particles, float text, camera FX | B | Fanturu | done | #15 |
| 14 | `juice.js` event table + hitstop/slow-mo | B | Fanturu | doing | fanturu/14-juice |  ⚠ skeleton version in PR #16 (danish/skeleton-juice): improve it, don't rebuild
| 15 | DOM HUD | C | | todo | |  ⚠ skeleton version in PR #16 (danish/skeleton-juice): improve it, don't rebuild
| 16 | Screens: title, how-to, pause, game over | C | | todo | |  ⚠ skeleton version in PR #16 (danish/skeleton-juice): improve it, don't rebuild
| 17 | Audio player + event table | C | | todo | |  ⚠ skeleton version in PR #16 (danish/skeleton-juice): improve it, don't rebuild
| 3 | GamePix SDK pause/resume/focus (arch task 18) | C | | todo | |
| 4 | Test upload of skeleton to GamePix (draft only) | C | | todo | |
| 19 | Sprite sheets + `assets/manifest.json` | C | | todo | |
| 20 | Post pass: chroma, vignette, flash, desaturate | B | | todo | |
| 22 | Real sounds + music | C | | todo | |
| 23 | Icon + cover | C | | todo | |

Phases, dependencies and done-when for each row: `docs/architecture/05-build-order.md`.

## Requests to other lanes
- A → C (28 Nov 16:40): **arena background** in the STYLE line, from the team's reference (stone colosseum, 3/4 top-down, stepped stands, portcullis gate top-centre, red banners, torches/braziers, sand floor with pebbles and grass tufts). Key `arena.floor`, one image **480×270**, no magenta (it's the full background). It must line up with gameplay:
  - walkable sand = `WORLD.ARENA` in `src/core/config.js`: **x 24–456, y 56–250**, corners rounded with radius ~32 px (stadium shape, not a full oval);
  - top 56 px: wall + stands (Fanturu's crowd sprites sit there, keep a calm area for them) with the gate centred at x 240;
  - sides 24 px and bottom 20 px: thin walls only, so the floor stays big;
  - no characters, no text, no dark shadows on the sand (telegraphs are drawn on it and must stay readable).
  Generate at a larger size if needed, then downscale with nearest-neighbour to 480×270. Lane A will make movement respect the rounded corners.
- A → C (28 Nov 16:30): **sprites in the new STYLE (JAM.md)**, task 19. Generate with `node scripts/gen-image.mjs` (STYLE line first in every prompt; no game/boss names), key out the magenta, save to `assets/sprites/`, list each in `assets/manifest.json` (`03-types-and-data.md` format). **One static image per key is enough to start**: views swap the code-drawn placeholder for any key that exists, animations can come later.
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
- A → B (28 Nov 16:30): phase-2 look: when `mob.phase >= 2` and a texture `<mob.sprite>.p2` exists (e.g. `mob.slime.p2`), MobView should switch to it (fall back to tinting the current one). Small change in `src/fx/views/mob-view.js`.
- A → B, C (28 Nov 20:40): the user asked lane A for a prototype-quality skeleton across lanes (`tasks/skeleton-juice.md`). Telegraph/projectile/puddle views, particles, float text, camera juice, `juice.js`, HUD, screens, banner and audio beeps now exist. Please pull and **improve** these files instead of starting fresh. Your #12 and #12b views were kept as-is (merged over mine). Fanturu: `src/fx/particles.js`, `float-text.js`, `camera-fx.js` and `juice.js` now exist on main and overlap your #13 branch (`fanturu/13-fx-toolkit`); keep whichever version is better per file.
- A → B (28 Nov 19:45): `mob.color` is now in the read API (MobView). Please read it instead of `mob.def.color` in `src/fx/views/mob-view.js` (PR #10 review note 2).
- _(from → to: what you need, e.g. "A → B: need a 'dash' trail effect on `player:dash`")_
- A → B (28 Nov 18:10): the Slime now fights but is invisible. Tasks 11/12 should draw `world.mob` (placeholder box ok), `world.telegraphs` (circle / capsule / rays shapes, fill `t/duration`, red when `locked`) and `world.projectiles`. Read-only, see `src/core/types.js`.
