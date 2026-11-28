# #B12 Enraged witch: floats and has magic fireballs circling her
lane: B   branch: <name>/witch-float   owner: (unclaimed, Fanturu's lane)

Goal: in phase 2 the witch looks like she is floating off the ground, with a few small magic fireballs
orbiting her, so her enraged phase reads at a glance.

Files: src/fx/views/mob-view.js (or a small new src/fx/witch-aura.js), src/fx/tuning.js (+ a `witchAura` block)
Reads: src/fx/views/mob-view.js, src/fx/views/actor-view.js, src/fx/views/shadow.js
Events: uses `mob:phase` (start, witch only), `mob:dead` / round end (stop); adds none
Out of scope: any gameplay change (the fireballs are decoration and never hit the player);
the witch sprite itself (C14 makes `witch-p2.png`); other mobs.

Spec:
- Float: from `mob:phase`, lift the witch sprite about 6-8 px off the ground and bob it up and down
  (sine, about 2 px, about 1.2 s period). The ground shadow stays on the ground and shrinks/fades a
  little at the top of the bob, so it reads as floating. Squash & stretch and hit flash still apply.
- Fireballs: 3 small glowing balls (about 4-6 px, additive glow, short fading tail) orbiting the
  witch's body centre on a flat ellipse (about 22 x 10 px, so it reads as 3/4 top-down). Balls in the
  back half draw behind the sprite, the front half in front (y-sort by orbit angle). One lap about 1.6 s.
- Colour: crimson to match the "hex" `witch-p2.png` (orb pixels `#d16275`): glow `#e0455a`, white
  core `#ffffff`, tail fading to transparent.
- On `mob:phase` itself: balls pop in one by one with a small burst. On death: balls fly outward and
  fade. Pool everything, no per-frame allocations.
- Tunables in `src/fx/tuning.js`: `witchAura: { lift, bobAmp, bobPeriod, count, orbitW, orbitH, lap, size, color }`.

Done-when:
- Round 3 phase 1: witch stands on the ground, no fireballs.
- After the phase-2 roar: the witch floats and bobs, 3 fireballs circle her, passing behind and in front.
- They stop and clear when she dies or the round ends; 60 fps holds; no console errors;
  `node scripts/sim-test.mjs` green.

Test (UI/UX):
1. `__jam.cheat.skipTo(2)` → witch on the ground, no fireballs.
2. Hit her below half HP → roar, she lifts off and bobs, fireballs pop in.
3. Walk around her → balls pass behind and in front; shadow stays on the floor.
4. Kill her → balls burst outward and fade, nothing left behind.

## Log (each stage appends ONE line; newest last)
- plan 29 Nov 05:10: requested by the lead (Danish) with the C14 witch p2 art.
- plan 29 Nov 05:15: lead picked the "hex" recolour (crimson dress, white hair), so the fireballs are crimson `#e0455a`.
