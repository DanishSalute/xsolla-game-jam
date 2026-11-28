# #8 Health, attack instances, resolver, Perfect Dodge
lane: A   branch: danish/8-resolver   owner: Danish

Goal: hits land, dodges that are just in time become Perfect Dodges (+1 Focus, heal), the player can die.
Files: src/game/combat/shapes.js (new), src/game/combat/attack-instance.js (new), src/game/combat/resolver.js (new), src/game/world.js, src/game/game.js, TASKS.md
Reads: docs/architecture/04-gameplay-spec.md §1 and §3, 01-modules.md (combat), src/game/player/player-states.js
Events: emits player:perfectDodge, player:hurt, player:dead, player:heal, mob:hit, mob:stagger, mob:dead, mob:down, projectile:end, run:end; adds none
Out of scope: mobs and their AI (task 9), hazards ticking (9b), rounds/victory (task 10). Mob hits go through hooks the Mob class will implement.

Done-when:
- the exact rule in 04 §3: covers / recent / coversFrom, one Focus per dodge, i-frames avoid without marking
- player hit: damage, knockback, 0.6 s i-frames, hurt state; HP 0 -> dead -> gameover after 1.2 s
- player attacks hit world.mob once per instance; skill staggers and clears mob projectiles
- the resolver is the only place that changes health

Test (Node headless + browser cheats):
1. cheat.testSlam(0.5): stand still -> player:hurt 18 dmg, hp 82, state hurt
2. testSlam(0.5), dodge 0.1 s before impact -> player:perfectDodge, focus 1, heal
3. dodge 0.3 s before impact (out of the circle) -> no damage, no Focus
4. three testSlams at once during one dodge -> only one Focus
5. godMode off, 6 slams -> player:dead, after 1.2 s game.state 'gameover'

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 17:05
build: ok 28 Nov 17:30 (shapes, AttackInstance, resolver, death flow, keyboard restart, cheats godMode/testSlam)
test: PASS steps 1-5 headless + browser, no console errors, diff-id aae2b20a
review: 0🔴 self-review: resolver is the only health writer; instant attacks checked once; perfect capped at one per dodge
