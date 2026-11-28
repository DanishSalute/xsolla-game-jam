# #5 Core contract (src/core)
lane: A   branch: danish/5-core   owner: Danish

Goal: every lane can import the shared core (events, types, config, clock, input, math, rng) and build against it.
Files: src/core/types.js (new), src/core/config.js (new), src/core/clock.js (new), src/core/input.js (new), src/core/math.js (new), src/core/rng.js (new), TASKS.md
Reads: docs/architecture/01-modules.md (core section), 03-types-and-data.md, 04-gameplay-spec.md §6
Events: uses none; adds none (events.js already merged in #1)
Out of scope: renderer, game loop, facades (task 6). No engine imports in src/core.

Done-when:
- all six files match the APIs in 01-modules.md and pass `node --check`
- Clock: hitstop freezes simDt, slowmo scales it, both count down in real time
- Input: buffered `consume()` works for 0.12 s; blur clears held keys
- Rng is deterministic for a seed

Test (Node, no browser needed):
1. `node --check` on each file → no errors
2. Clock: tick(0.016) after hitstop(0.05) → simDt 0; after 0.06 s real → simDt 0.016
3. Clock: slowmo(0.2, 0.4) then tick(0.1) → simDt 0.02
4. Rng(42) twice → same first 5 numbers
5. Input with a fake target: keydown Space, consume('dodge') → true once, then false

## Log (each stage appends ONE line; newest last)
plan: ok 28 Nov 15:35
build: ok 28 Nov 15:50 (6 core files)
test: PASS (node checks 1-5) diff-id e5293f5b
review: 0🔴 self-review, APIs match 01-modules.md
