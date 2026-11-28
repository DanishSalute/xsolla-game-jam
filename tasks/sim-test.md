# #24a Headless sim regression test
lane: A   branch: danish/sim-test   owner: Danish

Goal: one Node command runs the game simulation headless (no browser, no Phaser) and fails loudly if core gameplay breaks.
Files: scripts/sim-test.mjs (new), tasks/sim-test.md (new), TASKS.md
Reads: src/core/events.js, clock.js, rng.js, config.js, src/game/tuning.js, src/game/game.js
Events: listens to all; emits ui:start only; adds none
Out of scope: any change under src/, browser/render checks, CI wiring.

Done-when:
- `node scripts/sim-test.mjs` prints 10 PASS lines and a summary, exits 0 (exits 1 on any FAIL)
- checks: boot, perfect-dodge, one-focus-per-dodge, skill, full-run, restart, death, pause, determinism, no-NaN
- every Game uses a fixed seed; every wait loop has a max-time guard so the test can never hang
- `node scripts/check.mjs` ends with `check: PASS`

Test (headless):
1. `node scripts/sim-test.mjs` from the repo root → 10 PASS, `sim-test: 10/10 passed`, exit code 0

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov (10 checks from the task brief, Node built-ins only, no src/ changes)
build: ok 28 Nov (scripts/sim-test.mjs: fake input, event log, bounded run/runUntil helpers)
test: PASS 10/10, exit 0
