# #9b Swipe, lob, hazards, Rise Again, Blink: Zombie and Witch rounds
lane: A   branch: danish/9b-zombie-witch   owner: Danish

Goal: the Zombie swipes up close, charges from afar and rises once after "dying"; the Witch lobs potions that leave burning puddles and blinks away when you get close.
Files: src/game/mobs/attacks/swipe.js (new), src/game/mobs/attacks/lob.js (new), src/game/mobs/attacks/index.js, src/game/mobs/abilities/blink.js (new), src/game/combat/hazards.js (new), src/game/combat/resolver.js, src/game/mobs/mob-ai.js, src/game/world.js, TASKS.md
Reads: docs/architecture/06-mobs.md, 04-gameplay-spec.md §2-3
Events: emits mob:down, mob:rise, mob:phase, mob:blinkStart, mob:blinkEnd, hazard:spawn, hazard:end; adds none
Out of scope: visuals (lane B), sounds (lane C), endless mode.

Done-when:
- swipe: circle reach px in front, direction locks at lockAt; lob: impact circle then puddle hazard
- puddle: 5 dmg per 0.5 s while inside, normal i-frames apply, only the impact can be perfect-dodged
- Zombie Rise Again: first death -> down 1.5 s (unhittable) -> rise at 40% HP -> roar -> phase 2 (frenzy swipe, faster); second death is final
- Witch Blink: player within 55 px, 4 s cooldown, 0.35 s shimmer, reappears >= 140 px away
- hazard damage goes through the resolver

Test (headless + browser):
1. skipTo(1), stand next to the zombie → telegraph attackId swipe, hurt 15
2. stand far → charge; killMob → mob:down, then mob:rise hp 80 + mob:phase 2; killMob again → mob:dead, round clear
3. skipTo(2) → potionLob telegraph, impact, hazard:spawn; standing in the puddle ticks 5 dmg
4. walk next to the witch → mob:blinkStart then blinkEnd, distance >= 140
5. no console errors

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 19:00
build: ok 28 Nov 19:20 (swipe, lob, hazards, Rise Again, Blink)
test: PASS steps 1-5 headless + browser (zombie down/rise/phase2/dead, witch lob+puddle+blink), no console errors, diff-id ac01fb5a
review: 0🔴 self-review: hazard damage via resolver with reused shape; blink never damages; mob-ai.js 256 lines
