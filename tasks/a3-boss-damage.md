# A3 Boss damage tuning (lead playtest numbers)
lane: A   branch: danish/combat-boss-tune   owner: Danish

Goal: every boss hit hurts; the player has to read telegraphs instead of trading hits.
Files: src/game/mobs/defs.js, tasks/a3-boss-damage.md, DECISIONS.md
Reads: src/game/mobs/phases.js
Events: uses existing; adds none
Out of scope: player numbers, mob HP, attack timing.

Done-when:
- damage numbers below are in `defs.js`; phase 2 overrides go through the phase `set` map
- `node scripts/sim-test.mjs` 14/14

Numbers (before -> after):
- Slime: Hop Slam 10 -> 15; Bubble Volley 6 -> 30 per bubble (phase 2: 45); Triple Hop stays 10
- Zombie: Swipe 15 -> 30; Charge 20 -> 40 (phase 2: 50); Frenzy Swipe 15 -> 30
- Witch: Magic Ball 12 -> 30; Potion Lob impact 14 -> 10; puddle tick 5 -> 10; Ball Ring 10 -> 20 per ball

Test (UI/UX, max 5 steps, each with an expected result):
1. Take a slime bubble in phase 1, then in phase 2 -> HP drops 30, then 45
2. Get hit by the zombie charge before and after it rises -> 40, then 50
3. Stand in a witch puddle -> 10 per tick

## Log (each stage appends ONE line; newest last)
- build: numbers from the lead's playtest applied; sim-test 14/14 (bot run: 0 damage, 101 s)
