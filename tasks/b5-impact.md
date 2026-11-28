# B5 Impact pass + anime-style impact frames (plus B6 p2 tint bug fix)
lane: B   branch: danish/b5-impact   owner: Danish (lead covering Lane B for impact pass)

Goal: High-impact combat feedback without epilepsy hazard (flashes capped <= 3 Hz). Anime-style slash crescents, high-contrast black/white impact silhouette flash, directional spark cones, heavy Skill freeze and zoom. Also fixes B6 p2 tint glow race.
Files: src/fx/juice.js, src/fx/tuning.js, src/fx/views/mob-view.js, tasks/b5-impact.md, DECISIONS.md, TASKS.md
Reads: src/fx/tuning.js, src/fx/juice.js
Events: none added (uses existing player:strike, mob:hit, player:skill, player:hurt)
Out of scope: screen shaders, gameplay balance tuning (A3/A9)

Done-when:
- Player strike spawns bold anime-style slash crescent (thick outer colored sweep + bright inner core).
- Mob hit triggers anime impact frame: high-contrast stark flash, directional sparks radiating from strike angle.
- Flash frequency strictly respects <= 3 Hz safety limit.
- Skill hit feels massive: heavier freeze, screen shake, large shockwave ring.
- Phase 2 mob swap clears any lingering orange glow tint (B6 fixed).

Test:
1. `node scripts/check.mjs` PASS.
2. `node scripts/sim-test.mjs` 14/14 PASS.
3. In-game: strike mob -> crisp anime crescent slash + punchy impact frame.

## Log (each stage appends ONE line; newest last)
- plan: card written, branch danish/b5-impact
- build: dual anime slash arc, punchy mob hit impact frames + directional sparks, zoom punches, B6 p2 glow cleared
- test: check PASS, sim-test 14/14, diff-id cbfb9cc1
