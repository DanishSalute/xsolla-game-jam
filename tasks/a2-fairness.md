# A2 Fairness audit + perfect-dodge bot
lane: A   branch: danish/a2-fairness   owner: Danish

Goal: prove the game is fair and beatable: every tell and recover is at least 0.35 s at every level, and a scripted bot that only reads the world clears all 3 rounds with zero damage.
Files: scripts/sim-bot.mjs (new), scripts/sim-test.mjs (+2 checks), DECISIONS.md (+1 line), TASKS.md (A2 row)
Reads: src/game/mobs/mob-ai.js, src/game/combat/resolver.js, src/game/mobs/defs.js
Events: uses mob:telegraph, mob:attack, player:hurt, player:perfectDodge; adds none
Out of scope: changing mob numbers (that is A3, after human playtests); any change under src/game unless the audit finds a real unfairness (then log it first).

Done-when:
- `node scripts/sim-test.mjs` has a `fairness` check (tell and recover floor at levels 0-5) and a `bot-run` check (3 rounds, 0 `player:hurt`, at least 1 perfect dodge per attack kind seen).
- Both pass; the other 10 checks still pass; `node scripts/check.mjs` passes.

Test (no UI change, so no browser steps):
1. `node scripts/sim-test.mjs` → all checks PASS, bot-run prints rounds cleared and perfect-dodge count.

## Log (each stage appends ONE line; newest last)
- plan: card written, branch danish/a2-fairness
- build: scripts/sim-bot.mjs + checks `fairness`, `bot-run`; bot found 3 real issues, fixed in src/game (see DECISIONS.md)
- test: PASS sim-test 12/12 on seed 12345; bot-run also clean on 20 seeds (0 damage, 12-18 perfect dodges); diff-id 3d97c94e
- review: pending (needs another lane or the lead)
- review: 0🔴 by lead (Danish), diff-id 86f5a7ea
