# B1 Phase-2 look
lane: B   branch: fanturu/b1-phase2   owner: Fanturu

Goal: after the roar the mob looks different: it swaps to its `<sprite>.p2` texture when one exists, otherwise it keeps its sprite and gets a persistent tint, so phase 2 is readable even with no new art.
Files: src/fx/views/mob-view.js (phase-aware texture + tint), src/fx/tuning.js (+phase tint colours per mob)
Reads: src/fx/views/mob-view.js, src/fx/views/actor-view.js, src/fx/assets.js (hasTexture)
Events: uses none (the view reads `mob.phase`); adds none
Out of scope: the `.p2` sprites themselves (lane C task C4), animations (B2), changing the juice rows.

Done-when:
- `MobView.sync` reads `m.phase`. At phase >= 2, if `hasTexture(scene, <mob.sprite>.p2)` the body switches to that texture once (not every frame); otherwise a per-mob tint (glow) is applied once.
- Phase 1 is untouched; a new mob gets a fresh view, so nothing carries over between rounds or runs.
- Works for the real-sprite case, the code-drawn placeholder case (`ph.mob.*`, tint fallback) and the plain-quad case.
- Existing juice glow (`mob:phase` orange, `mob:rise` green) still works and is not overwritten once set.
- No per-frame work when the phase has not changed; `node scripts/check.mjs` passes; no console errors or warnings.

Test (UI/UX, max 5 steps):
1. start a run, Slime at phase 1 -> `views.mob.body.texture.key` is the normal one, `glow` is null
2. set `world.mob.phase = 2` with no `.p2` texture loaded -> within a frame `views.mob.glow` is the Slime's phase tint and the texture key is unchanged; screenshot shows a visibly different colour
3. generate a stand-in `mob.slime.p2` texture in the page, then set phase 2 on a fresh Slime -> the body texture key becomes `mob.slime.p2`, only once (swap counter 1)
4. kill the mob / `skipTo(1)` (Zombie) -> the new mob view starts at phase 1 with no tint and the normal texture
5. spam 200 `mob:phase` events -> no errors, display-list object count flat

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov (user: proceed without asking; card self-approved)
build: done; test: PASS steps 1-5 @fb698244 (headless Chrome CDP: phase 1 normal texture + no glow; phase 2 without .p2 -> tint #ff7a5c, texture unchanged; with a stand-in mob.slime.p2 -> swapped exactly once, and a later mob:phase event does not tint the p2 art; next round's mob starts clean; 200x phase spam objects flat 89, 0 errors). Bug found by testing: juice's mob:phase glow would have tinted real .p2 art; MobView.setGlow now skips it when .p2 art is showing
review: 0🔴 1🟡 @fb698244 (self-review; 🟡 the .p2 path is only tested with a generated stand-in texture because no real .p2 sprites exist yet (lane C task C4); real manifest-loaded textures not exercised)
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/22
