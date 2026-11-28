# 05 — Build order: phases and tasks per lane

Goal: the three lanes work in parallel from hour 1 with almost no shared files.
Each task below becomes a row in `TASKS.md` and a scope card in `tasks/` (`/jam-plan`) before
coding. Times are targets, not promises; anything past its slot gets cut or simplified.

## Phase 0 — Contracts and skeleton (one person, lane A, ~90 min). Everything else waits on this merge.

| # | Task | Lane | Files | Done when |
|---|---|---|---|---|
| 5 | Core contract | A | `src/core/*` (events, types, config, clock, input, math, rng) | files match `01`/`02`/`03`; `node --check` passes |
| 6 | Skeleton loop | A | `index.html` (minimal; C takes it over after), `src/main.js`, `src/game/game.js`, `src/fx/fx.js`, `src/ui/ui.js`, three tuning files, `vendor/three.module.min.js` | page shows a coloured placeholder square you can move with WASD; facades exist with empty methods; `window.__jam` works |

The facades (`Fx`, `Ui`, `Game`) are created **empty but with the final method names**, so B and C
fill in their own folders without touching `main.js`.

**While phase 0 runs (no code conflicts):**
- B: read `01` (fx section) and `04 §7`; sketch shaders; prepare particle presets in notes.
- C: lock the STYLE line in `JAM.md`, generate the first player and mob sprites with
  `node scripts/gen-image.mjs`, write `assets/manifest.json`, read the GamePix SDK docs.

## Phase 1 — Playable with placeholders (parallel, Sat afternoon)

| # | Task | Lane | Depends on | Done when |
|---|---|---|---|---|
| 7 | Player: move, dodge, strike, Focus | A | 6 | states and numbers per `04 §1`; events emitted |
| 8 | Health, attack instances, resolver, Perfect Dodge | A | 7 | `04 §3` rule passes the test steps on the card |
| 9 | Mob + AI (states, attack choice, combos) + slam/lunge/volley + Slime | A | 8 | Slime fight playable start to finish incl. phase 2 (`06-mobs.md`) |
| 9b | swipe + lob patterns, hazards, Rise Again, Blink + Zombie and Witch | A | 9 | all three rounds playable per `06-mobs.md` |
| 10 | Flow, rounds, score, cheats | A | 9 | title → fight → between → next → gameover → restart |
| 11 | Stage, assets, sprite, view system (placeholder quads) | B | 6 | world entities appear and move; y-sorted |
| 12 | Telegraph, projectile, hazard and shadow/z views | B | 11 | telegraphs fill and turn red on lock; jumps arc with a ground shadow; puddles show |
| 12b | Arena dressing: wall, gate, crowd reactions | B | 11 | gate opens on `round:intro`; crowd cheers/gasps/laughs on the events in `04 §7` |
| 13 | Particles, float text, camera FX | B | 11 | presets fire from a debug key |
| 14 | `juice.js` event table + hitstop/slow-mo | B | 12, 13 | every row of `04 §7` fires on its event |
| 15 | DOM HUD | C | 6 | HP, Focus pips, mob bar, counters update from `game.world` |
| 16 | Screens: title, how-to, pause, game over | C | 6 | buttons emit `ui:*`; screens follow `game:state` |
| 17 | Audio player + event table (beeps first) | C | 6 | every row of `04 §8` makes a sound |
| 18 | GamePix SDK adapter + focus + **test upload (draft)** | C | 6 | build plays on GamePix draft; pause works |

Milestone (Sat evening): the full loop is playable with boxes, and the draft is uploaded.

## Phase 2 — Art and feel (Sat night / Sun morning)

| # | Task | Lane | Done when |
|---|---|---|---|
| 19 | Sprite sheets: player, slime, zombie, witch, bubble, magic ball, potion, puddle, arena wall/gate/crowd; manifest | C | anims from `03`/`06` play in game |
| 20 | Post pass: chroma, vignette, flash, desaturate | B | perfect dodge and death look distinct |
| 21 | Tuning pass from playtests (each lane its own tuning file) | A/B | 3 teammates each beat mob 1 in ≤ 3 tries |
| 22 | Real sounds + music | C | no beeps left |
| 23 | Icon 256², cover 1360×850 | C | files in `assets/store/` |

## Phase 3 — Ship (Sun, freeze 10:30 KL)

| # | Task | Lane | Done when |
|---|---|---|---|
| 24 | Bug bash: one full run each, file issues as cards | all | no crash or soft-lock |
| 25 | `/jam-publish` | C | submitted before 12:00 KL |

Stretch (only if phase 2 is done early): touch controls (C), upgrade pick between mobs (A + C),
a 4th mob (A data + C art).

## Who touches what (conflict check)

| File / folder | A | B | C |
|---|---|---|---|
| `src/core/**` | phase 0 only, then contract PRs | read | read |
| `src/main.js` | ✔ | — | — |
| `src/game/**` | ✔ | read API only | read API only |
| `src/fx/**` | — | ✔ | — |
| `src/ui/**`, `src/sdk/**`, `index.html`, `assets/**` | — | read `assets/manifest.json` | ✔ |
| `TASKS.md`, `DECISIONS.md` | append | append | append |

The only file all three need is `src/core/events.js`, and after phase 0 it only grows by
contract PRs. That is the whole reason this split works.
