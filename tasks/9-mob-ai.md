# #9 Mob AI + slam/lunge/volley + Slime round
lane: A   branch: danish/9-mob-ai   owner: Danish

Goal: a Slime enters the arena and fights: telegraphed Hop Slams and Bubble Volleys, Triple Hop in phase 2, punish windows, dies to strikes and Skills.
Files: src/game/mobs/defs.js (new), src/game/mobs/phases.js (new), src/game/mobs/mob.js (new), src/game/mobs/mob-ai.js (new), src/game/mobs/attacks/index.js|slam.js|lunge.js|volley.js (new), src/game/projectiles/projectile-pool.js (new), src/game/world.js, src/game/game.js, src/core/types.js (+RaysShape for volley telegraphs), docs/architecture/03-types-and-data.md, TASKS.md
Reads: docs/architecture/06-mobs.md, 04-gameplay-spec.md §2, src/game/combat/resolver.js (hooks)
Events: emits mob:spawn, mob:telegraph, mob:telegraphLock, mob:attack, mob:land, mob:stagger (wall), mob:phase, projectile:spawn, projectile:end; adds none
Out of scope: swipe/lob patterns, hazards, Rise Again, Blink (task 9b); rounds/victory (task 10). The run spawns the Slime directly until task 10.

Done-when:
- AI states intro, move, telegraph, locked, active, recover, stagger, roar, dead per 04 §2
- attack choice: skill when ready and in range, else weighted basic in range, else keep moving
- every attack telegraphed with the exact hitbox; combos repeat with shorter tells
- Slime phase 2 at 50% HP: roar, Triple Hop replaces Hop Slam, faster cycle
- projectiles pooled; homing/ring/bob params supported

Test (headless + browser):
1. Enter → mob:spawn slime, intro 1 s, then telegraphs appear in world.telegraphs
2. stand still 10 s → hurt by hop slams and bubbles, never two attacks at once
3. godMode, strike until HP ≤ 60 → mob:phase 2, later telegraphs have attackId tripleHop
4. strike to 0 → mob:dead, mob removed after 0.8 s
5. no console errors; telegraph shape equals the attack hitbox

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 17:45
build: ok 28 Nov 18:10 (defs, phases, Mob, MobAI, slam/lunge/volley, projectile pool, spawnMob)
test: PASS steps 1-5 headless + browser state checks (mob not drawn yet: lane B task 11), no console errors, diff-id 3b7cd627
review: 0🔴 self-review: one attack at a time; telegraph shape object = hitbox; patterns read only AttackDef.params; mob-ai.js 260 lines
