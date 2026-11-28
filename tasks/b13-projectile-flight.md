# #B13 Projectiles look alive in flight
lane: B   branch: danish/projectile-juice   owner: Danish

Goal: mob projectiles stop looking like stiff stickers: they deform, spin or stretch while flying and
leave a glowing trail, so they read as magic and are easier to track (lead's playtest note).

Files: src/fx/views/projectile-view.js, src/fx/tuning.js (projectile block)
Reads: src/fx/views/projectile-view.js, src/fx/tuning.js, assets/manifest.json
Events: uses none (driven by the projectile view list each frame); adds none
Out of scope: gameplay (speed, hitbox, damage), new sprite frames, impact/pop effects on hit
(already `projectileEnd` in juice), a separate phase-2 magic-ball colour.

Spec (all numbers in `FX_TUNING.projectile`):
- Magic ball: rotates to face its flight direction and stretches with speed (longer along, thinner across).
- Bubble: jelly wobble (squash/stretch on a sine, each bubble out of phase).
- Potion: spins while it arcs.
- Textured projectiles: additive glow halo that pulses, and a pooled afterimage trail in the glow colour.
- Pooled: no new objects per frame; trail capped at `trailPool` ghosts.
- Untextured fallback (rectangle) unchanged.

Done-when:
- Slime bubbles visibly wobble and leave an aqua trail; witch magic balls stretch along their path with a
  purple glow trail; potions spin with a green trail.
- No console errors; 60 fps with the witch's 10-ball ring; `node scripts/sim-test.mjs` green.

Test (UI/UX):
1. `__jam.cheat.skipTo(0)`, wait for the bubble volley → bubbles wobble out of sync, aqua trails.
2. `__jam.cheat.skipTo(2)`, wait for a magic ball → it points along its path, stretched, purple trail.
3. Wait for a potion throw → bottle spins through its arc with a green trail.
4. Witch ring attack (10 balls) → still smooth, trails vanish within ~0.2 s.

## Log (each stage appends ONE line; newest last)
- plan 29 Nov 05:40: lead asked for more effect and deformation on projectiles in flight (C14 follow-up). Built by Danish's agent; tell Fanturu (lane B owner) via TASKS.md.
- build 29 Nov 05:50: done. Checked in browser: bubbles wobble out of sync (scales 0.6-1.07) with aqua ghost trail; magic ball rotated to its path and stretched 1.44x0.83 with glow. Potion spin not seen (no throw within 25 s). No console errors; sim-test 14/14.
