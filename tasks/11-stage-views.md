# #11 Stage, assets, sprite, view system (placeholder quads)
lane: B   branch: fanturu/11-stage   owner: Fanturu

Goal: the arena is drawn by its own scene/view code, and the player and (later) mobs appear as y-sorted coloured placeholders with a ground shadow, ready for real sprites.
Files: src/fx/fx.js (slim down), src/fx/world-scene.js (new), src/fx/assets.js (new), src/fx/views/view-system.js (new), src/fx/views/player-view.js (new), src/fx/views/mob-view.js (new), src/fx/views/shadow.js (new), src/fx/views/actor-view.js (new, shared base of player/mob views), src/fx/views/arena-view.js (new, plain floor + wall only), src/fx/tuning.js (+placeholder/shadow keys)
Reads: src/fx/fx.js, src/game/world.js, docs/architecture/01-modules.md (fx section)
Events: uses none (views pull state from game.world); adds none
Out of scope: telegraph/projectile/hazard views (12), gate and crowd (12b), particles and float text (13), juice event table (14), real sprites and manifest.json (C, task 19), post filters (20).

Done-when:
- `Fx` keeps its public API (`load`, `start`, `update`, `render`); the scene lives in `world-scene.js`.
- `ViewSystem` creates a view per live mob in `game.world.mob` and destroys it when the mob is gone; `PlayerView` follows the player. Views only read game state.
- Every actor draws a ground shadow at (x, y) and its body at y - z; depth = layer * 10000 + y, so lower entities draw in front.
- Missing sprite texture falls back to a coloured quad (`hasTexture` false); no manifest file is required.
- `PlayerView` and `MobView` expose `flash(s)`, `squash(sx, sy, s)` and `destroy()` (bodies can be no-ops or simple tweens) so lane B tasks 13-14 can call them.
- `node scripts/check.mjs` passes; no console errors.

Test (UI/UX, max 5 steps):
1. load http://127.0.0.1:5173, press Enter → canvas shows wall strip and sand floor, a player quad with a shadow, no console errors
2. hold D 0.5 s → quad and shadow both move right together
3. in console `__jam` set player.z = 20 (or dodge-jump if available) → body rises, shadow stays on the ground
4. spawn a test mob via the debug hook (or `game.world.mob = <stub mob>`) and put it above and below the player → the lower one draws in front; clearing it removes its view
5. resize the window to phone width (~390 px) → canvas scales to fit, still centred

## Log (each stage appends ONE line; newest last)
build: done @be96782f (views, shadow, assets, scene split; manifest optional)
test: PASS steps 1-5 @cca0b0b5 (headless Chrome via CDP, 0 JS errors; not run: restart-twice and 30 s idle stutter checks)
review: 1🔴 2🟡 @cca0b0b5 (shadow alpha applied twice; blink 6 Hz; per-frame flash calls)
review: fixed shadow double-alpha, blink 12→6 Hz, flash only on change; re-test steps 1-5 PASS, check PASS @be6796b5
review: 0🔴 0🟡 @be6796b5 (self-review of the 3 changed hunks; test steps 1-5 re-run PASS on this diff-id)
ship: rebased on task 10, steps 1-5 re-run PASS, check PASS @90203345
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/10
