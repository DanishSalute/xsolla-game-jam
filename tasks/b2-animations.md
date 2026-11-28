# B2 Sprite animations from the manifest
lane: B   branch: fanturu/b2-anims   owner: Fanturu

Goal: when the manifest provides `anims` for a sprite, the player and mobs play the right animation for what they are doing (idle, move, telegraph, attack, ...). With no manifest, no sprite, or a missing animation, nothing changes: the placeholder or static frame is drawn exactly as today.
Files: src/fx/views/actor-view.js (+`playAnim`, animation state tracking), src/fx/views/player-view.js (+state -> anim map), src/fx/views/mob-view.js (+aiState -> anim map, swapSheet for animated .p2), src/fx/tuning.js (+state->anim tables)
Reads: src/fx/assets.js (createAnims names animations `<spriteKey>:<anim>`), docs/architecture/03-types-and-data.md (manifest), src/fx/views/actor-view.js
Events: uses none (views read `state` / `aiState`); adds none
Out of scope: the sprite sheets and manifest (lane C C1/C2), projectile/hazard/crowd/gate sprite animation, new anim names beyond the manifest spec, phase-2 anim sets.

Done-when:
- `ActorView.playAnim(name)` plays `<spriteKey>:<name>` only if that animation exists in `scene.anims`; it never restarts the animation that is already playing, and does nothing for rectangle or placeholder bodies.
- Player map: idle, move, dodge, strike, skill, hurt, dead (from `player.state`; falls back to `idle` when a state has no anim). Mob map: idle/move/telegraph/locked->telegraph/attack(active)/recover/stagger/roar/dead (+ down->dead, rise->idle, blink->move, land when present), from `mob.aiState`.
- A missing anim falls back to the closest existing one (e.g. `locked` -> `telegraph` -> `idle`), and to the static frame if none exist. No exceptions, no per-frame texture lookups beyond a cached `Set` of known anims.
- Facing flip and squash still work on animated sprites.
- `node scripts/check.mjs` passes; no console errors or warnings; no per-frame allocation in `sync`.

Test (UI/UX, max 5 steps, using a generated sprite sheet + in-page manifest because lane C has delivered none):
1. no manifest (current state) -> game runs, mob and player draw the code placeholder, `playAnim` is never called, no errors
2. add a generated 4x3 sheet as `mob.slime`, create its anims (`idle`, `move`, `telegraph`, `attack`, `dead`), start a Slime round -> `body.anims.currentAnim.key` is `mob.slime:idle`/`:move` while walking, `:telegraph` during the tell, `:attack` when active
3. an anim missing from the sheet (e.g. `recover`) -> falls back to `idle` with no error and no restart flicker (the current anim key does not change every frame)
4. player sheet with `idle`/`move`/`dodge` -> pressing a move key plays `move`, a dodge plays `dodge`, then returns to `idle`
5. kill the mob -> `dead` plays and holds; `skipTo(1)` -> the next mob starts on `idle`; 200 rapid state flips cause no errors and a flat object count

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov (user: proceed without asking; card self-approved)
build: done; test: PASS steps 1-5 @a71f40dd (headless Chrome CDP with GENERATED sprite sheets + in-page anims, since lane C has delivered none: no manifest -> no animation, no errors; Slime move/telegraph(+locked)/attack/dead play, recover falls back to idle with 0 flicker over 11 frames; player idle/move/dodge/idle follow input; next round's mob clean; 200 state flips objects flat 99; 0 errors; B1 suite re-run still passes). Bug found by combining B1+B2: Phaser's running animation overwrote the one-time .p2 setTexture, so animated phase 2 would have looked identical; fixed with ActorView.swapSheet (anims keyed by the active sheet)
review: 0🔴 1🟡 @a71f40dd (self-review; 🟡 only exercised with generated stand-in sheets, never with real manifest-loaded sheets or the real anim names lane C will ship; a mob/player whose manifest lacks e.g. 'recover' just keeps its fallback)
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/23
