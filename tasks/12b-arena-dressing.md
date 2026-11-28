# #12b Arena dressing: wall, gate, crowd reactions
lane: B   branch: fanturu/12b-arena   owner: Fanturu

Goal: the arena feels alive: a stone wall with a gate that opens when a round starts, and a crowd strip that bounces, cheers, gasps and goes quiet with the fight.
Files: src/fx/views/arena-view.js (wall detail, gate, crowd), src/fx/views/crowd.js (new), src/fx/views/gate.js (new), src/fx/views/view-system.js (+subscribe arena to events), src/fx/tuning.js (+arena/crowd keys)
Reads: src/fx/views/arena-view.js, src/core/events.js (ROUND_INTRO, MOB_DOWN, MOB_RISE, MOB_PHASE, MOB_HIT, MOB_STAGGER, PLAYER_PERFECT_DODGE, PLAYER_HURT, ROUND_CLEAR), docs/architecture/04-gameplay-spec.md §7
Events: uses existing events only (subscribe on the bus); adds none
Out of scope: dust/particles at the gate (13), screen shake (13), crowd sound (C, task 17), banner (C, task 16), real crowd sprites (placeholders only).

Done-when:
- The wall strip has a gate (a dark door in the wall at the mob entrance). It plays an open animation on `round:intro` and closes again after the mob has walked in.
- The crowd is a row of simple figures (pooled quads) in the wall strip. Idle: slow bob. `cheer` (jump + faster bob, ~0.8-1 s) on `round:intro`, `mob:phase`, `round:clear`, `player:perfectDodge`, big `mob:hit`, wall `mob:stagger`. `gasp` (lean back, brief freeze) on `player:hurt`. Silent (no bob) while the mob is `down`, resumes on `mob:rise`.
- Crowd reacts to the same events only; no new events, no state written to `game.world`.
- No per-frame allocation (fixed crowd array, simple tweens driven by dt); no flash above 3 Hz.
- Cheer/gasp state resets when a new run starts; no timers left from the previous run.
- `node scripts/check.mjs` passes; no console errors.

Test (UI/UX, max 5 steps):
1. start a run → crowd figures visible in the wall strip, idle-bobbing (`__jam.fx.views.arena.crowd.mode === 'idle'`)
2. `bus.emit('round:intro', ...)` or start a round → gate state `open` then `closed`; crowd mode `cheer` for about 1 s then back to `idle`
3. `__jam.cheat.setFocus(3)` + `testSlam` dodge (or emit `player:perfectDodge`) → crowd `cheer`; emit `player:hurt` → crowd `gasp`
4. Zombie round: kill it once (`killMob`) → on `mob:down` crowd is `silent`, on `mob:rise` it resumes (mode back to `idle`)
5. phone width (390 px) → crowd and gate scale with the canvas, nothing cut off

## Log (each stage appends ONE line; newest last)
build: done; test: PASS steps 1-5 @300506d9 (headless Chrome CDP, real bus events: gate opens/closes, cheer/gasp/silent/resume, restart resets, 0 errors/warnings)
review: 0🔴 0🟡 @300506d9 (self-review; fixed figure array, no per-frame allocation, bus listeners removed on destroy, no flash >3 Hz)
ship: merged https://github.com/DanishSalute/xsolla-game-jam/pull/14
