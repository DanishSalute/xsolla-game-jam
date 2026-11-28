# #14 juice.js: improve the skeleton table (not a rebuild)
lane: B   branch: fanturu/14-juice   owner: Fanturu

Goal: close the gaps between Danish's skeleton `juice.js` (PR #16) and the spec's juice table (04 §7), so colours, held tells, phase glow and round/restart beats all land.
Files: src/fx/particles.js (colour fix), src/fx/juice.js (+rows below), src/fx/views/actor-view.js (+held squash, release, persistent glow), src/fx/views/mob-view.js (only if the glow needs a hook), src/fx/tuning.js (+numbers for the new rows)
Reads: src/fx/juice.js, src/fx/views/actor-view.js, docs/architecture/04-gameplay-spec.md §7
Events: uses existing events only; adds none
Out of scope: post filters (vignette, chroma, desaturate: task 20), dizzy stars and dodge afterimage (art-ish, cut), bubbles while a puddle lives, sounds/HUD/banner (C), rewriting rows that already match the spec.

Gaps found (checked against the merged skeleton, not assumed):
1. **Particle colours are ignored.** `Particles.emit(..., { color })` calls `setParticleTint`, which Phaser 4 does not apply at emit time, so every cyan/gold/red/mob-colour burst renders in the preset's default tint. Fix: a function-valued `tint: { onEmit }` that reads a per-emit override. Verified in screenshots (cyan, gold, red, default all correct after the fix, all wrong before).
2. `mob:telegraph` squash eases back at once; the spec holds it for the whole tell. Add held squash + `release()` on `mob:attack`.
3. `mob:phase`: the mob should glow for the rest of the fight; the skeleton only bursts and shakes. Add a persistent glow (cleared on a new mob).
4. `mob:rise`: spec has a green glow and trauma 0.3; the skeleton only bursts.
5. `round:intro`: spec has dust x20 and trauma 0.2 at the gate; no handler exists.
6. `projectile:end`: spec has puff x4 and potion glass shards x10 on landing; the skeleton only puffs on `hit`/`cleared`, so a landed potion and a wall hit show nothing.
7. `run:start`: particles, floating texts and camera shake/zoom are not cleared on restart, so trauma and live texts carry into the next run.

Done-when:
- Coloured emits render in the requested colour (checked by pixel sampling, not just by eye).
- Telegraph squash holds until `mob:attack`; phase glow persists until the mob is replaced; rise, round:intro, projectile landing and restart behave as listed.
- Nothing else in the skeleton table changes: same numbers, same handlers, same toolkit calls.
- No per-event allocation beyond the existing pattern; 200x event spam keeps the display list flat; no console errors or warnings.
- `node scripts/check.mjs` passes.

Test (UI/UX, max 5 steps):
1. emit `player:perfectDodge`, `mob:hit` {big:true} and `player:hurt`, screenshot → sparks are cyan, gold and red; a plain `emit('burst')` with no colour stays default
2. Slime round, wait for a telegraph → `views.mob.squashY` stays ~0.85 for the tell, returns to 1 after `mob:attack`
3. emit `mob:phase`, then let the mob act for 3 s → the mob glow is still on; start a new round or run → glow is off
4. `round:intro` → dust + `trauma` ~0.2; `projectile:end` {reason:'landed'} → shards, {reason:'wall'} → puff
5. emit a big `mob:hit` (trauma ~0.6) then `run:start` → trauma 0, no live texts, particles cleared, no errors; 200x mixed event spam keeps the object count flat

## Log (each stage appends ONE line; newest last)
plan: redone after PR #16 (skeleton juice) merged; my first from-scratch version is saved locally on branch backup/fanturu-14-mine and is not being shipped
build: done; test: PASS steps 1-5 @cb9e177e (headless Chrome CDP: coloured bursts by pixel count cyan 501 / gold 322 / red 471 / default white 94, no cross-colour leaks; telegraph squash held 0.85 for 21 frames then 0.996; phase glow persists 3 s, new round's mob has none; round:intro dust 20 + trauma, projectile landed 10 shards / wall 4 puffs / cleared 0; run:start trauma 0.6->0, texts 2->0, particles 60->0; 200x spam objects flat 99, 62 fps, 0 errors)
review: 0🔴 1🟡 @cb9e177e (self-review; 🟡 not verified by eye: glow tint look on the placeholder sprites (MULTIPLY) and rise glow; mob:rise still also bursts as before)
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/18
