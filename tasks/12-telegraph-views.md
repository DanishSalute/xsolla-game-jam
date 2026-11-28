# #12 Telegraph, projectile and hazard views
lane: B   branch: fanturu/12-telegraph   owner: Fanturu

Goal: the player can read every attack: a danger shape fills as the tell runs and turns red when it locks; projectiles fly with a ground shadow; witch puddles show on the floor.
Files: src/fx/views/telegraph-view.js (new), src/fx/views/projectile-view.js (new), src/fx/views/hazard-view.js (new), src/fx/views/mob-view.js (+source field, fixes stale view after restart), src/fx/views/view-system.js (+pools synced from world.telegraphs / projectiles / hazards), src/fx/tuning.js (+telegraph/projectile/hazard keys), DECISIONS.md (append 3 Hz blink entry)
Reads: src/core/types.js (TelegraphView, ProjectileView, HazardView, shapes), src/fx/views/view-system.js, docs/architecture/04-gameplay-spec.md §7 (telegraph rows)
Events: uses none (views pull from game.world); adds none
Out of scope: particles/sparks (13), juice event table (14), crowd and gate (12b), real sprites (C; placeholders only).

Done-when:
- Each entry in `world.telegraphs` draws its exact shape (circle, capsule or rays) in the danger colour, filled by `t / duration`; when `locked` it turns red and blinks.
- Projectiles are drawn per id at (x, y - z) with a shadow at (x, y); views are pooled/reused and removed when the projectile leaves `world.projectiles`.
- Hazards are drawn as a floor disc at (x, y, radius) in the magic colour, fading out over the last part of `duration`.
- Views are keyed by entity id; no per-frame allocation of new Graphics/objects once the pools are warm; no stale views after a round ends (`world` clears the arrays).
- Lock blink is capped at 3 Hz (UX rule: no flash above 3 Hz), not the 20 Hz in 04 §7 (photosensitivity). I'll record that in DECISIONS.md.
- `node scripts/check.mjs` passes; no console errors.

Test (UI/UX, max 5 steps):
1. start a run, wait for the Slime to telegraph a slam → a circle appears at the player's position and fills; after the lock it is red and blinking; it disappears when the attack ends (`__jam.fx.views` telegraph count returns to 0)
2. force the Slime volley (or `__jam.game.world.projectiles.length > 0`) → projectile quads with shadows fly; count of projectile views equals `world.projectiles.length` every frame
3. use the cheat to go to the Witch round and wait for a potion lob → a puddle disc appears at the landing point and fades out; hazard view count returns to 0 afterwards
4. let the round end / restart → telegraph, projectile and hazard view counts are 0, no console errors
5. phone width (390 px) → telegraph shapes still scale with the canvas and stay aligned with the mob

## Log (each stage appends ONE line; newest last)
build: done; test: PASS steps 1-5 @e1a9f0f4 (headless Chrome CDP across Slime/Zombie/Witch, view counts == world every frame, capsule drawn via injection, 0 errors; also fixed task-11 stale mob view after restart via source identity)
review: 0🔴 0🟡 @e1a9f0f4 (self-review; telegraph blink 3 Hz per DECISIONS.md; no per-frame object allocation: Graphics reused, projectile views pooled)
ship: rebased on mob.color change (mob-view uses mob.color), reload OK 0 errors, check PASS @d8982b2b
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/13
