# A9 Strike reach & knockback feel
lane: A   branch: danish/a9-strike-feel   owner: Danish

Goal: Strike hitbox matches the anime slash arc (reach/radius enlarged), crisp knockback on mob hit so strike feels punchy and connects cleanly.
Files: src/game/tuning.js, tasks/a9-strike-feel.md, DECISIONS.md, TASKS.md
Reads: src/game/tuning.js, src/fx/juice.js
Events: none added (uses existing player:strike, mob:hit)
Out of scope: mob defs (A3), graphics (B5 already done)

Done-when:
- Strike reach increased to 22px, radius to 16px (matches the 24px visual slash crescent).
- Strike knockback increased from 40 to 80 px/s (crisp, noticeable pushback).
- `sim-test` 14/14 PASS.
- Bot still clears all 3 rounds with 0 damage.

Test:
1. `node scripts/check.mjs --lane A` PASS.
2. `node scripts/sim-test.mjs` 14/14 PASS.

## Log (each stage appends ONE line; newest last)
- plan: card written, branch danish/a9-strike-feel
- build: strike reach 18->22, radius 12->16, knockback 40->80 px/s, bot range adjusted
- test: check PASS, sim-test 14/14, diff-id 7ce0e4b8
