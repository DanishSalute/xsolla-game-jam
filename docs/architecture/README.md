# Architecture — Die Once

Status: **draft v1, 28 Nov**. Written for the concept in `docs/game-ideas/02-idea-realtime-mob-duel.md`
and the prototype in `prototypes/mob-duel/`. Changes to anything marked **contract** go through
a PR plus a `DECISIONS.md` line (see "Changing a contract" below).

Decided (28 Nov): **2D sprites in a 3/4 top-down view** (fake 2.5D: y-sorting, drop shadows and a
`z` height for jumps and arcs), **Terraria-style look** (pixel dirt, grass, stone, night sky), a
**gladiator arena** with **one mob per round**: Slime, Zombie, Witch, then an endless loop.
Still assumed: the player is a small arena fighter, no upgrades between rounds (stretch goal).
Names, sprites and colours are data, so art changes never touch code.

| Doc | What it pins down |
|---|---|
| [README.md](README.md) | Principles, layers, data flow, frame order, ownership map, conventions |
| [01-modules.md](01-modules.md) | Every file: owner, purpose, public API |
| [02-events.md](02-events.md) | **Contract:** every event name and its payload |
| [03-types-and-data.md](03-types-and-data.md) | **Contract:** shared types (JSDoc), mob/attack data format, asset manifest |
| [04-gameplay-spec.md](04-gameplay-spec.md) | Player, mob AI, attacks, Perfect Dodge rules, health, numbers |
| [05-build-order.md](05-build-order.md) | Phases and tasks per lane, what can run in parallel |
| [06-mobs.md](06-mobs.md) | The three mob fights: attacks, phases, numbers, arena dressing |

---

## 1. Principles (why the code is shaped like this)

1. **Contracts first, code second.** Events, types, asset keys and the world read-API are written and
   merged before lane work starts. After that, three agents can build in parallel against them.
2. **Simulation knows nothing about pixels.** `src/game/**` never imports Phaser and never touches
   the DOM. It is plain JS that can run in Node. That makes it testable and keeps lanes apart.
3. **Two ways to talk, one direction each.**
   - *State (pull):* views and HUD **read** the world every frame through a read-only API. They never write.
   - *Moments (push):* one-off things (a hit, a perfect dodge, a death) are **events** on the bus.
     Lane B and C react to events; they never call into gameplay.
4. **Data over code.** Mobs and attacks are data records. A new mob is a new entry in
   `src/game/mobs/defs.js` plus a sprite, not a new class.
5. **Composition over inheritance.** One shallow base (`Actor`) plus small parts (`Health`, `Body`,
   `Hurtbox`). No inheritance deeper than one level.
6. **Every tunable number has one home.** Each lane has its own tuning file, so tuning never causes
   merge conflicts between lanes.
7. **Small files, one job each.** Under 300 lines, one main export, named by what it does.
8. **Fail soft.** A missing sprite renders a coloured placeholder quad. A missing sound is silent.
   Nobody is blocked waiting for art.

## 2. Layers and ownership

```
            ┌──────────────────────────── src/main.js (A) ────────────────────────────┐
            │  boot, wiring, fixed-step loop                                           │
            └───────┬──────────────────────┬───────────────────────────┬──────────────┘
                    │                      │                           │
   ┌────────────────▼─────┐   ┌────────────▼─────────────┐   ┌─────────▼─────────────────┐
   │ src/game/  (lane A)  │   │ src/fx/  (lane B)         │   │ src/ui/ + src/sdk/ (C)     │
   │ simulation, rules,   │   │ Phaser scene, sprites,    │   │ DOM HUD, screens, audio,   │
   │ AI, combat, rounds    │   │ views, particles, shake,  │   │ touch input, save, GamePix │
   │ NO Phaser, NO DOM    │   │ post FX, hitstop/slowmo   │   │                            │
   └──────┬───────▲───────┘   └─────▲──────────▲──────────┘   └──────▲───────────▲─────────┘
          │ emit   │ read            │ on       │ read world           │ on        │ read world
          ▼        │                 │          │                      │           │
   ┌──────────────────────────────── src/core/ (contract) ──────────────────────────────────┐
   │ events.js (bus + names) · types.js (JSDoc) · config.js (shared constants) ·            │
   │ clock.js (time scale, hitstop, slow-mo) · input.js (actions) · math.js · rng.js        │
   └────────────────────────────────────────────────────────────────────────────────────────┘
   assets/ (C): sprites, audio, manifest.json — read by fx (sprites) and ui (audio)
```

| Area | Owner | May import from |
|---|---|---|
| `src/core/**` | **contract** (built by A in phase 0, then changed only by contract PR) | nothing outside core |
| `src/game/**`, `src/main.js` | A — gameplay | `core` |
| `src/fx/**`, `assets/fx/**`, shaders | B — juice / world visuals | `core`, `vendor/phaser`, `game` **read API only** (`World` getters) |
| `src/ui/**`, `src/sdk/**`, `assets/**`, `index.html` | C — HUD, screens, audio, SDK, art, ship | `core`, `game` read API only |

Rules the reviewer checks:
- `src/game` imports only from `src/core` and `src/game`.
- `src/fx` and `src/ui` never call a method that changes game state. Gameplay is changed only by
  input actions (`core/input.js`) and UI intent events (`ui:*`, `sdk:*`).
- Only `main.js` imports from all three lanes.

## 3. Data flow in one frame

```
real time ─► clock.tick(realDt) ─► simDt (0 during hitstop, ×0.2 during slow-mo)
input.poll()  ─► actions (move vector, dodge pressed, strike pressed, skill pressed)
game.update(STEP) × n   (fixed 1/60 s steps, n from accumulator of simDt)
    └─ emits events (player:perfectDodge, mob:hit, ...) synchronously
          ├─ fx/juice.js reacts: particles, shake, flash, clock.hitstop(), clock.slowmo()
          └─ ui/audio.js reacts: sounds;  ui/hud.js reacts: pop animations
fx.update(realDt, simDt)  ─► views read world, move sprites; particles step
(Phaser renders)          ─► sprites, particles, camera filters
ui.update(realDt)         ─► HUD reads world (hp, focus, score) and updates the DOM only on change
input.endFrame()          ─► clears "pressed this frame" flags
```

Why a fixed step for the simulation: the Perfect Dodge window is 0.15 s (9 frames). A fixed 1/60 s
step makes that window the same on a 60 Hz laptop and a 144 Hz monitor. Visual-only code (particles,
tweens) uses real or scaled `dt` directly.

Pause: when `game.state` is `paused`, `main.js` skips `game.update` and `fx` still renders (frozen
picture, with the pause screen on top). The GamePix SDK pause and the browser `blur` both set paused.

## 4. Game flow (states)

```
boot ─► title ─(ui:start)─► intro ─► fighting ─(mob dead)─► between ─► intro (next mob)
                                       │  ▲
                              (pause)  ▼  │ (resume)
                                      paused
                                       │
                             (player dead) ─► gameover ─(ui:restart)─► intro (run 1)

            (round 3 mob dead) ─► victory ─(ui:restart)─► intro (run 1)
```
Owned by `src/game/flow.js` (A). Each change emits `game:state {from, to}` so UI can show screens
without knowing why the state changed.

## 5. Conventions (all lanes)

- Plain JavaScript ES modules, no bundler. Phaser 4.2.1 is vendored in `vendor/` (import map `phaser`).
- **Units:** distances in logical pixels of the 480×270 world, time in seconds, angles in radians,
  speeds in px/s. Origin top-left, **+x right, +y down** (screen style). Phaser uses the same
  y-down space, so no conversion anywhere.
- **Naming:** files `kebab-case.js`; classes `PascalCase`; functions and fields `camelCase`;
  constants `UPPER_SNAKE`; event names `noun:verb` in lower camel (`player:perfectDodge`).
- One main export per file, named exports only (no `export default`).
- JSDoc on every exported class/function, using the typedefs in `src/core/types.js`.
- No per-frame allocations in hot loops (reuse vectors, pool particles and projectiles).
- No `Math.random()` in `src/game`: use `core/rng.js` so runs can be replayed with a seed.
- Tunables go in the lane's tuning file, never inline: `src/game/tuning.js`, `src/fx/tuning.js`,
  `src/ui/tuning.js`. Shared constants (world size, layer order, palette) go in `src/core/config.js`.
- Debug handle: `window.__jam` (set in `main.js`) exposes `game`, `clock`, `bus` and cheat helpers
  for `/jam-test`. Nothing else is global.

## 6. Changing a contract

Contract files: `src/core/**`, `assets/manifest.json` keys, the docs `02-events.md` and
`03-types-and-data.md`.

1. Add, don't rename. Adding a new event or an optional payload field is cheap; renaming breaks
   two other lanes.
2. Make a small separate PR: the code change and the doc change together.
3. Add one line to `DECISIONS.md` and put a request row in `TASKS.md` for lanes that need to react.
4. `scripts/check.mjs` fails any `bus.emit/on` with an event name not in `src/core/events.js`.

## 7. How to add things (the common changes)

| I want to… | Touch only |
|---|---|
| add a mob | `src/game/mobs/defs.js` (A) + sprite and manifest entry (C); new pattern only if no existing one fits |
| add an attack pattern | `src/game/mobs/attacks/<name>.js` + register in `attacks/index.js` (A); telegraph look in `src/fx/views/telegraph-view.js` (B) |
| add an effect to a moment | `src/fx/juice.js` + `src/fx/tuning.js` (B) |
| add a sound | `assets/audio/` + manifest + `src/ui/audio.js` event table (C) |
| change a number | the lane's `tuning.js` |
