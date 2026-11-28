# A4 Rounded arena corners
lane: A   branch: danish/a4-rounded-corners   owner: Danish

Goal: nobody can stand in a corner that the arena art draws as wall: the floor is a stadium with corner radius 32.
Files: src/game/arena.js (new), src/game/tuning.js (+arena.corner), src/game/world.js, src/game/mobs/abilities/blink.js, src/game/projectiles/projectile-pool.js, scripts/sim-test.mjs (+1 check), scripts/sim-bot.mjs (wall prediction), DECISIONS.md, TASKS.md
Reads: src/core/config.js, src/game/world.js
Events: uses none; adds none
Out of scope: the arena art itself (C3); the mob entering through the gate at the top centre (still inside the floor); fx or ui files.

Done-when:
- Player, mob, Blink spots and projectiles all respect the rounded floor (`world.clampToArena`, `world.inArena`).
- sim-test `rounded-corners` passes: player pushed into all 4 corners stays on the arc; Blink never lands in a corner over 20 seeds.
- Bot still clears 3 rounds with 0 damage on 12 seeds.

Test (no UI change):
1. `node scripts/sim-test.mjs` -> 13/13 PASS.

## Log (each stage appends ONE line; newest last)
- plan: card written, branch danish/a4-rounded-corners
- build: arena.js stadium clamp, Blink + projectile use inArena, bot predicts walls with the real clamp
- test: PASS sim-test 13/13; bot-run clean on 12 seeds
- review: 0🔴 by lead (Danish), diff-id d7ce7f97
