# A8 Dodge stamina (2 charges)
lane: A   branch: danish/stamina   owner: Danish

Goal: the player can't spam dodge: 2 charges, one regenerates every 1.2 s, a Perfect Dodge refunds the charge it spent.
Files: src/game/player/stamina.js (new), src/game/player/player.js, src/game/player/player-states.js, src/game/combat/resolver.js, src/game/game.js, src/game/tuning.js, src/core/events.js (+1 event), src/core/types.js (+stamina read API), docs/architecture/02-events.md, scripts/sim-bot.mjs, scripts/sim-test.mjs, DECISIONS.md, TASKS.md
Reads: src/game/player/focus.js, src/game/player/player-states.js
Events: uses player:perfectDodge; adds `player:stamina {charges, max, progress}` (additive contract change, same PR as the docs)
Out of scope: HUD pips (lane C follow-up PR); stamina for strike or skill.

Done-when:
- 3rd dodge in a row is refused; one charge returns after 1.2 s; full refill between rounds; Perfect Dodge refunds.
- sim-test `stamina` passes; bot still clears 3 rounds with 0 damage on 12 seeds.

Test (no UI change in this PR):
1. `node scripts/sim-test.mjs` -> 14/14 PASS.

## Log (each stage appends ONE line; newest last)
- plan: card written (user asked for stamina after playtest: dodge too spammable, 2 charges)
- build: stamina.js + wiring; bot only dodges with a charge
- test: PASS sim-test 14/14; bot-run clean on 12 seeds
- review: lead (Danish) approved merge, diff-id 8f84a1b7 (self-review by Claude: check PASS, sim-test 14/14)
