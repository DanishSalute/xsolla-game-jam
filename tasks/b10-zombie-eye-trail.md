# #B10 Risen zombie: glowing yellow eye trail while it moves
lane: B   branch: <name>/zombie-eye-trail   owner: (unclaimed, Fanturu's lane)

Goal: after the zombie rises (phase 2), its two glowing yellow eyes leave a short glowing yellow streak behind them
whenever it moves, so the risen zombie looks scarier and you can read its path at a glance.

Files: src/fx/views/mob-view.js (or a small new src/fx/eye-trail.js), src/fx/tuning.js (+ an `eyeTrail` block)
Reads: src/fx/views/mob-view.js, src/fx/views/actor-view.js, assets/sprites/zombie-p2.png
Events: uses `mob:rise` (start), `mob:dead` / round end (stop); adds none
Out of scope: trails for the slime or witch; any change to the zombie sprite or to gameplay.

Spec:
- Only for the zombie, only after `mob:rise` (it is phase 2 from then on), only while it moves
  (speed above a small threshold; no trail while it stands, telegraphs or is staggered).
- Eye positions on the 40x48 `mob.zombie.p2` frame (top-left origin): left eye about (18, 22),
  right eye about (25, 22). Mirror x when the sprite faces left. Follow the sprite's squash/scale.
- Colour: the eye yellow `#f6de42` fading to transparent, additive blend, small (1-2 px) bright core.
- Length: about 0.2-0.3 s of history (a ribbon or a pooled stream of fading dots). Pool everything,
  no per-frame allocations (CLAUDE.md effect rules).
- Tunables in `src/fx/tuning.js`: `eyeTrail: { color, life, minSpeed, size, alpha }`.

Done-when:
- Round 2: before the zombie falls, no trail. After it rises, moving leaves two yellow streaks from the
  eyes that fade within ~0.3 s.
- The trail stops when the zombie stands still and is gone after it dies or the round ends.
- 60 fps holds; no console errors; `node scripts/sim-test.mjs` green.

Test (UI/UX):
1. `__jam.cheat.skipTo(1)`, fight to the zombie's fall → no trail in phase 1.
2. Let it rise and chase you → two glowing yellow streaks follow its eyes.
3. Stand behind it while it turns → trail flips with the facing, stays on the eyes.
4. Kill it → trail fades out, nothing left behind.

## Log (each stage appends ONE line; newest last)
- plan 29 Nov 04:45: requested by the lead (Danish) with the C14 zombie p2 art (grey-blue risen body, glowing yellow eyes).
- plan 29 Nov 04:55: lead picked the grey-blue body with yellow eyes, so the trail is yellow `#f6de42`.
