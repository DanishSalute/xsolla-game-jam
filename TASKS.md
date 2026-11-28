# TASKS.md — task board (lead: Danish)

Claim a task by putting your name in **Owner** and setting **Status** to `doing`, then commit
and push that change *before* you start coding (so the other agents see it).
Status: `todo` → `doing` → `review` (PR open) → `done` (merged to main).
Each task gets a scope card in `tasks/` via `/jam-plan` before code. Pick tasks **top to bottom
within your lane**: the order is the priority.

Lanes: **A** Gameplay (Danish, also lead) · **B** Juice/VFX (Fanturu) · **C** Art/Audio/UI/SDK/Ship
(**no named owner**: Danish holds it under rule 5 until a third teammate claims it; anyone may claim a C row)

## Where we are (Sun 29 Nov morning KL)
- `main` (36d28bb) has all 3 rounds working with real sprites for all actors, p2 variants, 10-frame player sheet with a 4-frame walk cycle (C13), stamina dodge (2 charges + HUD pips), rounded stadium arena (r=32), high-contrast anime impact frames, dual golden crescent slashes, and knockback feel. `sim-test` 14/14.
- **Done since yesterday:** B5 (impact pass), B6 (p2 tint bug fix), A9 (strike reach & knockback feel), C9 (HUD dodge pips), C13 (player walk cycle + detailed player sprite).
- **Not started:** real sounds/music loop (C5), icon + cover (C6), store texts (A5), arena background (C3), puddle sprite + dodge roll (C11), mob animation frames (C12), screen juice (B8), tuning pass 1 (A3).

## Milestones (KL time) — a milestone is done only when its exit check passes on `main`
| When | Milestone | Exit check |
|---|---|---|
| **Sun 08:00** | **M3+M4 Asset & Sound Push** | arena background in and used by views; puddle sprite; real audio files; icon/cover ready |
| **Sun 10:30** | **Feature freeze** | after this only crash / soft-lock fixes; no new mechanics |
| **Sun 11:00** | **Final package** | final build packaged and verified locally |
| **Sun 12:00** | **M5 Ready to Submit** | ready on GamePix with icon, cover, and store text (deadline 13:00) |

## Rules for everyone (lead)
1. `node scripts/sim-test.mjs` and `node scripts/check.mjs` pass before every merge. A red sim-test blocks the merge.
2. Every PR gets one review by another lane (the lead reviews within 30 min if no one else can).
3. Improve existing files; don't rebuild. Stay in your lane's files; ask through *Requests* below.
4. A task that runs over its milestone by 1 hour gets cut or simplified: tell the lead, log it in the JAM.md cut log.
5. Lane C has no named owner: the lead holds it; a third teammate may claim any C row (put your name in Owner).
6. **No lane waits for another.** Every hand-off below goes through a fixed asset key or an existing
   event, and every view already falls back to code-drawn art when a key is missing. Build against the
   key; the art or the consumer can land in either order.

## Hand-off contracts (fixed now, so lanes don't block each other)
| Key / thing | Made by | Used by | Spec | Fallback until both sides land |
|---|---|---|---|---|
| `arena.floor` | C3 | B7 | 480×270 full background, no magenta; walkable sand = `WORLD.ARENA` x 24–456, y 56–250, corner radius 32; gate centred x 240 in the top 56 px | current code-drawn arena |
| `hazard.puddle` | C11 | B7 | 96×48 flat top-down oval, magenta bg; manifest anim `bubble` (1–4 frames) | current Graphics circle |
| `player` anim `dodge` | C11 | player view (already plays manifest anims) | 1–2 frames on `player-sheet.png`, same 44×46 frame (rebuild with `scripts/build-player-sheet.py`) | walk frame 1 |
| `mob.<id>` anims `telegraph`, `attack`, `recover`, `stagger` | C12 | B2 (done, plays any anim present) | extra frames on the mob's sheet, same frame size; also `<id>.p2` if time | static frame |
| sound keys `sfx.*`, `music.*` | C5 | `src/ui/audio.js` (lane C) | names and events in `04-gameplay-spec.md` §8; files in `assets/audio/`, listed in manifest `audio` | current WebAudio beep per key |
| `docs/store-page.md` | A5 | C8 | title, 100–500 char description, how-to-play, tags incl. `vibe-coded` | — (C8 can't submit without it) |
| `assets/store/icon.png`, `cover.png` | C6 | C8 | 256×256 < 1 MB; 1360×850 < 1.5 MB; from a gameplay screenshot + title "DIE ONCE" | — (never cut) |

## Lane A — Gameplay + lead (Danish) — files `src/game/**`, `src/main.js`, `scripts/sim-*`
| # | Task | Owner | Milestone | Status | Done when |
|---|------|-------|-----------|--------|-----------|
| A1 | **Lead:** review PRs within 30 min, keep `main` green, run `/jam-test` on `main` at every milestone, sign each one off in DECISIONS.md | Danish | all | doing | each milestone's exit check signed off |
| A5 | GamePix store texts in `docs/store-page.md` (title check that "Die Once" is free, else backup title; description 100–500 chars; how-to-play; tags incl. `vibe-coded`) | | M1 | todo | file merged; C1/C8 copy from it |
| A9 | Strike feel, gameplay side: strike hitbox matches the visible slash (reach/arc in `tuning.js`), small knockback on `mob:hit` from a strike, bigger on Skill; no new event (uses existing `mob:hit` payload) | Danish | M2 | done | sim-test green incl. `bot-run`; feels like the sword connects |
| A3 | Tuning pass 1 from 3 playtests (`src/game/tuning.js`, `mobs/defs.js`) | | M2 | todo | numbers + reasons in DECISIONS.md; Slime beatable in 3 tries |
| A7 | Tuning pass 2 + bug bash with everyone; fix crash / soft-lock only after 10:30 | | Sun 10:30 | todo | 3 full runs each, no crash or soft-lock |
| A6 | Stretch: endless mode after CHAMPION (rounds loop with `level + 1`) | | M4 | todo | only if M1–M3 done; sim-test covers level 2 |

## Lane B — Juice / VFX (Fanturu) — files `src/fx/**`, `assets/fx/**`
| # | Task | Owner | Milestone | Status | Done when |
|---|------|-------|-----------|--------|-----------|
| B6 | **Bug (~15 min): p2 art tinted orange.** On `mob:phase`, `juice.js` ~l.138 calls `setGlow(phaseGlow)` before `MobView._applyPhase` swaps to `<sprite>.p2`, so `hasP2Art` is false and the multiply tint stays. Fix in `MobView.setGlow`: treat the mob as p2 when `hasTexture(scene, `${spriteKey}.p2`)`, or clear the glow after `swapSheet` | Danish | M2 | done | `__jam.fx.scene.children.list` → `mob.slime.p2` has `tintTopLeft` 16777215 after the roar |
| B5 | **Impact pass (top priority from the playtest).** In `juice.js` + `fx/tuning.js`: big bright slash arc + trail on `player:strike` (readable over a 28 px sprite); 1–2 frame white impact flash on the mob + longer hitstop on `mob:hit`; directional sparks along the hit angle; Skill hit = shockwave ring + bigger zoom punch + heavier shake; stronger `player:hurt` (red flash, knock shake). Keep flashes ≤ 3 Hz | Danish | M2 | done | a stranger can tell strike, Skill and getting hurt apart with eyes closed to the HUD; 60 fps holds |
| B7 | Views use the new art keys: `arena-view.js` draws `arena.floor` when the texture exists (crowd and gate stay on top); `hazard-view.js` draws `hazard.puddle` (scaled to the hazard radius, plays `bubble`) with the circle as fallback | | M3 | todo | with the keys: art shows; without: today's look, no errors |
| B3 | Readability on the real background: telegraph contrast, shadows, float-text size (test with `arena.floor` if in, else a screenshot of the C3 draft) | | M3 | todo | each telegraph is clear in a 1× screenshot |
| B8 | Title + end screen juice hooks: camera drift / particles behind title, slow-mo + burst on CHAMPION, desaturate on FALLEN (fx only; screens stay lane C) | | M4 | todo | both end screens feel different; no effect runs during pause |
| B9 | Final perf check with all art + sounds in: 3-minute run, particle cap, no per-frame allocations | | Sun 10:30 | todo | no drops in the Performance panel |
| B10 | **Risen zombie eye trail** (lead request): after `mob:rise`, the zombie's glowing yellow eyes leave a short yellow streak while it moves. Card `tasks/b10-zombie-eye-trail.md` (eye positions, colour, tunables) | | M4 | todo | trail only in phase 2 and only while moving; gone after death; 60 fps |
| B11 | **Enraged slime grows** (lead request): on the slime's `mob:phase`, tween the slime's sprite scale up (about 1.3x) and keep it for phase 2; new number in `fx/tuning.js` | | M4 | todo | phase-2 slime is visibly bigger than phase 1; squash & stretch still works |
| B12 | **Enraged witch floats + fireballs** (lead request): from the witch's `mob:phase`, she floats and bobs above her shadow and 3 small magic fireballs orbit her (decoration only, no hits). Card `tasks/b12-witch-float-fireballs.md` | | M4 | todo | phase-2 witch floats with 3 orbiting fireballs; gone after death; 60 fps |
| B13 | **Projectiles alive in flight** (lead request): magic ball faces + stretches along its path, bubble wobbles, potion spins; glow halo + pooled afterimage trail. Card `tasks/b13-projectile-flight.md` | Danish | M4 | review | bubbles wobble with aqua trails, magic ball stretched with purple trail; no console errors |

## Lane C — Art, audio, UI, SDK, ship (lead holds it; claimable) — files `src/ui/**`, `src/sdk/**`, `assets/**`, `index.html`
| # | Task | Owner | Milestone | Status | Done when |
|---|------|-------|-----------|--------|-----------|
| C9 | HUD dodge pips under FOCUS: branch `danish/hud-dodge-pips` (0d05377) is ready on top of main; open the PR, check it rendered at 960×540 | Danish | M2 | done | pips fill/empty with `player:stamina`; merged |
| C13 | Player walk cycle + more detailed player sprite (40 px, 48 colours, outline): `scripts/build-player-sheet.py`, card `tasks/c13-player-walk.md` | Danish | M3 | done | `player:move` plays a 4-frame walk; feet on the shadow |
| C1 | **GamePix (overdue, never cut):** real SDK adapter in `src/sdk/gamepix.js` from the GamePix SDK docs (no invented calls; no-op when SDK absent) mapping pause/resume to `sdk:pause` / `sdk:resume`; zip with `scripts/make-zip.mjs`; draft upload via `/jam-publish` (registered email; `xsolla` MCP authorised via `/mcp`) | | M1 | todo | M1 exit check passes in the GamePix iframe |
| C3 | Arena background `arena.floor` (spec in Hand-off contracts) | | M3 | todo | in `assets/sprites/` + manifest; B7 draws it |
| C11 | Puddle sprite `hazard.puddle` (flat oval, not a pill) + player `dodge` pose on `player-sheet.png` | | M3 | todo | in manifest; puddle shows once B7 lands; dodge pose plays |
| C5 | Real sounds + one fight music loop + crowd loop; keep the `audio.js` API, swap each beep for a file, keep the beep if a file is missing | | M4 | todo | every row of 04 §8 has a sound; M mutes; no autoplay errors |
| C7 | HUD/screens polish: "click to play" focus prompt for the iframe, how-to on title (Space dodge, J strike, K Skill, M mute), check at 960×540 and phone width | | M4 | todo | readable at every size; prompt shows until first click |
| C6 | Icon 256² + cover 1360×850 from gameplay with real sprites + title "DIE ONCE" (never cut) | | M4 | todo | files in `assets/store/`, under size limits |
| C12 | Mob animation frames: `telegraph`, `attack`, `recover`, `stagger` for slime, zombie, witch (one pose strip per mob via `scripts/sheet-process.py`) | | M4 | todo | anims listed in manifest; B2 plays them |
| C8 | Final publish + submit with `/jam-publish` (texts from A5, art from C6) | | M5 | todo | submitted by 12:00; visible on the jam page |

Cut order if we run late (first to go first): A6 endless → C12 mob anim frames → B8 screen juice →
C5 music (keep beeps for missing sfx) → B3 readability polish → A9 knockback.
**Never cut:** C1, C6, C8, B5, A5.

## Done
1 concept + events · 5 core · 6 skeleton · 7 player · 8 resolver · 9 mob AI + Slime · 9b Zombie + Witch ·
10 rounds/victory · 24a sim-test · 11 stage/views · 12 telegraph/projectile/hazard views · 12b gate + crowd ·
13 particles/text/camera · 14 juice table · skeleton HUD/screens/audio · B0 post pass · B1 phase-2 swap ·
B2 manifest animations · B4 performance · A2 fairness + bot · A4 rounded arena · A8 stamina dodge ·
C2 sprites (player, slime, zombie, witch, projectiles) · C4 phase-2 sprites · C10 player sheet ·
C9 HUD dodge pips · B5 anime impact frames + dual slash crescent · B6 p2 tint bug fix · A9 strike reach & knockback · C13 player walk cycle.
PRs #1–#35.

## Requests to other lanes
- _(from → to (time): what you need)_
- Danish (C14) → lane B (Sun 04:45): rows **B10** (risen zombie eye trail) and **B11** (enraged slime grows); Sun 05:10: **B12** (enraged witch floats with orbiting fireballs); Sun 05:45: **B13** projectile flight look, built by Danish in `src/fx/views/projectile-view.js` + `fx/tuning.js` (Fanturu: heads-up, avoid those two files until it merges). New mob art lands with C14.
- The p2 tint bug request (Sat 17:50) is now row **B6**; the arena and sprite requests (Sat 16:15/16:20)
  are rows **C3**, **C11**, **C12** with specs in *Hand-off contracts*.
