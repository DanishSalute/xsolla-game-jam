# 01 — Modules: every file, its owner and its public API

Signatures are JavaScript with JSDoc-style types (see `03-types-and-data.md`). "Read API" means
getters that lanes B and C may call; everything else is internal to the owning lane.

```
index.html                     C   #game (Phaser canvas) + #ui (DOM) + import map → vendor/phaser.esm.min.js
src/main.js                    A   boot + wiring + fixed-step loop + window.__jam
src/core/                      contract
  events.js  types.js  config.js  clock.js  input.js  math.js  rng.js
src/game/                      A   (no Phaser, no DOM)
  game.js  flow.js  world.js  tuning.js  score.js  rounds.js
  actor/      actor.js  health.js  body.js
  player/     player.js  player-states.js  focus.js
  mobs/  mob.js  mob-ai.js  defs.js  phases.js
  mobs/attacks/  index.js  slam.js  lunge.js  volley.js  swipe.js  lob.js
  mobs/abilities/  blink.js
  combat/hazards.js
  combat/     attack-instance.js  resolver.js  shapes.js
  projectiles/ projectile.js  projectile-pool.js
src/fx/                        B
  fx.js  world-scene.js  assets.js  tuning.js  juice.js
  particles.js  float-text.js  camera-fx.js  post.js
  views/  view-system.js  arena-view.js  player-view.js  mob-view.js  hazard-view.js
          projectile-view.js  telegraph-view.js  shadow.js
src/ui/                        C
  ui.js  hud.js  screens.js  audio.js  save.js  touch.js  tuning.js  ui.css
src/sdk/gamepix.js             C
assets/manifest.json           C   (contract keys)
assets/sprites/ assets/audio/ assets/fx/ assets/store/
```

---

## src/main.js (A)

Boot order (each step awaits the previous):
1. `const bus = new EventBus()`, `const clock = new Clock()`, `const input = new Input(window)`, `const rng = new Rng(seed)`.
2. `const game = new Game({ bus, clock, input, rng })`.
3. `const fx = new Fx({ parent, game, bus, clock })`; `await fx.load()` (creates the Phaser game).
4. `const ui = new Ui({ root, game, bus, input })`; `await ui.load()`.
5. `initGamePix({ bus })` (C's adapter).
6. `game.boot()`, `bus.emit(EVENTS.GAME_BOOT)`, `fx.start(frame)` (Phaser's loop calls `frame`).

Frame (see README §3): `clock.tick(realDt)` → accumulate `simDt` → `game.update(STEP)` up to
`MAX_STEPS` times → `fx.update(realDt, simDt)` → `fx.render()` → `ui.update(realDt)` → `input.endFrame()`.

Sets `window.__jam = { game, clock, bus, input, cheat }` where `cheat` has `godMode(on)`,
`setFocus(n)`, `killMob()`, `skipTo(index)`. Cheats live in `src/game/game.js` and are only
reached through this handle.

---

## src/core/ (contract)

### events.js
```js
export const EVENTS = Object.freeze({ GAME_BOOT: 'game:boot', /* … full list in 02-events.md */ });
export class EventBus {
  on(name, fn)    // → unsubscribe function
  once(name, fn)  // → unsubscribe function
  off(name, fn)
  emit(name, payload) // synchronous; each listener wrapped in try/catch, errors console.error'd
}
```
Listener errors never stop the game: a broken effect must not break the fight.
In dev (`location.hostname` is localhost/127.0.0.1), `emit` warns on names not in `EVENTS`.

### types.js
JSDoc `@typedef`s only, no runtime code (`export {}`). Content in `03-types-and-data.md`.

### config.js
```js
export const WORLD = Object.freeze({ W: 480, H: 270, ARENA: { x: 24, y: 56, w: 432, h: 194 } }); // top 56 px = wall + crowd
export const MAX_FRAME_DT = 0.1;       // clamp after tab switches
export const STEP = 1 / 60;            // simulation step, seconds
export const MAX_STEPS = 5;            // spiral-of-death guard
export const LAYERS = Object.freeze({ FLOOR: 0, DECAL: 1, SHADOW: 2, ACTOR: 3, PROJECTILE: 4, PARTICLE: 5, TEXT: 6 });
export const PALETTE = Object.freeze({ /* 16 hex colours from the STYLE line, shared by fx + ui */ });
```

### clock.js
```js
export class Clock {
  realDt; simDt; simTime;          // read
  tick(realDt)                     // → simDt; counts down hitstop/slowmo in *real* seconds
  hitstop(seconds)                 // freeze sim; keeps the longer of current and new
  slowmo(scale, seconds)           // e.g. 0.2 for 0.4 s; keeps the stronger (lower scale)
  reset()
}
```
Lane B calls `hitstop`/`slowmo` from `juice.js`. Gameplay never calls them (feel stays in one place).

### input.js
```js
export const ACTIONS = Object.freeze(['dodge', 'strike', 'skill', 'pause', 'confirm', 'mute']);
export class Input {
  constructor(target)              // listens to keydown/keyup on target; clears all on blur
  get move()                       // {x, y} normalised, 0..1 length, from WASD/arrows/virtual stick
  isDown(action)                   // held
  consume(action)                  // true once if pressed within the buffer window (0.12 s), then clears
  setVirtual(action, down)         // for touch buttons (C)
  setVirtualMove(x, y)             // for touch stick (C)
  endFrame()
}
```
Default bindings: move WASD/arrows, dodge Space/Shift, strike J/Z, skill K/X, pause P/Escape,
confirm Enter/Space, mute M. **Input buffering** (`consume`) means a dodge pressed 0.1 s before the
dash cooldown ends still fires: a standard game-feel fix that costs nothing.

### math.js
`clamp, lerp, approach(cur, target, maxDelta), len(x,y), dist(ax,ay,bx,by), norm(out,x,y),
angle(x,y), angleDiff(a,b), circleOverlap(ax,ay,ar,bx,by,br), segmentCircle(x1,y1,x2,y2,cx,cy,r)`.
Pure functions, no allocation (write into an `out` object where a vector is returned).

### rng.js
```js
export class Rng { constructor(seed); next(); range(min,max); int(min,maxIncl); pick(arr); weighted(items, weightKey='weight') }
```
Mulberry32. The seed is shown on the game-over screen for bug reports.

---

## src/game/ (A)

### game.js — facade
```js
export class Game {
  constructor({ bus, clock, input, rng })
  update(step)                     // one fixed step
  // Read API (B and C may call):
  get state()                      // FlowState string
  get world()                      // World (read-only by contract)
  get score()                      // ScoreView
  get run()                        // { index, seed }
  // Cheats (only via window.__jam.cheat)
}
```

### flow.js
```js
export class GameFlow {
  state                            // 'boot'|'title'|'intro'|'fighting'|'between'|'paused'|'gameover'|'victory'
  set(next)                        // emits game:state {from,to}; validates against allowed transitions
  update(step)                     // intro/between timers
}
```
Listens to `ui:start`, `ui:restart`, `ui:pauseToggle`, `sdk:pause`, `sdk:resume` and the `pause`
input action. `paused` remembers the state to return to.

### world.js
```js
export class World {
  bounds                           // WORLD.ARENA
  player                           // Player
  mob                              // Mob | null (one mob per round)
  projectiles                      // ProjectilePool (iterable of live projectiles)
  attacks                          // AttackInstance[] currently active
  telegraphs                       // TelegraphView[] (plain data, see types)
  hazards                          // Hazard[] (puddles), read as HazardView
  nextId()                         // monotonic int ids for every entity
  update(step)                     // order below
  clampToArena(actor)
  clear()
}
```
Update order inside one step (fixed, documented so nobody reorders it by accident):
1. `player.update(step)` (reads input, moves, may start dodge/strike/skill)
2. `mob.update(step)` (AI; may add telegraphs/attack instances/projectiles)
3. `projectiles.update(step)`
4. `resolver.resolve(world)` (all hits, perfect dodges, deaths → events)
5. `hazards.update(step)` (ticks puddle damage through the resolver)
6. remove expired attacks/telegraphs/projectiles/hazards; `rounds.update(step)`; `score.update(step)`

### actor/actor.js
```js
export class Actor {
  id; kind;                        // 'player' | 'mob'
  x; y; z; radius;                 // z = height above the floor (jump arcs, hover)
  facingX; facingY;                // unit vector
  body;                            // Body
  health;                          // Health
  invulnTime;                      // seconds of i-frames left
  state; stateTime;                // current state name + seconds in it
  setState(name)                   // resets stateTime; no-op if same
  get isInvulnerable()
  update(step)                     // ticks timers + body
}
```

### actor/health.js
```js
export class Health {
  constructor(max)
  get current(); get max(); get ratio(); get isDead()
  damage(amount)                   // → { applied, killed } ; clamps at 0; no-op if dead
  heal(amount)                     // → applied ; clamps at max; no-op if dead
  setMax(max, refill = true)
  reset()
}
```
Health only counts. Invulnerability, knockback and events belong to the actor/resolver.

### actor/body.js
```js
export class Body {
  vx; vy;                          // knockback velocity, decays
  drag                             // per-second retention factor, e.g. 0.002
  push(dirX, dirY, speed)
  update(step, actor)              // moves actor by velocity, applies drag
}
```

### player/player.js + player-states.js + focus.js
```js
export class Player extends Actor {
  focus;                           // FocusMeter
  dodge;                           // { startedAt, fromX, fromY, dirX, dirY, cooldown } (sim time)
  strikeCooldown; skillLock;
  update(step, input, world)       // delegates to the current state's handler
}
// player-states.js: one object per state with enter(p), update(p, step, input, world), exit(p)
export const PLAYER_STATES = { idle, move, dodge, strike, skill, hurt, dead };
export class FocusMeter { value; max; add(n); spend(n) /* → bool */; get isFull(); reset() }
```
State rules are in `04-gameplay-spec.md`.

### mobs/mob.js + mob-ai.js + defs.js
```js
export class Mob extends Actor {
  def;                             // MobDef (frozen data)
  level;                           // run index scaling
  ai;                              // MobAI
  phase;                           // 1 | 2
  currentAttack;                   // { def: AttackDef, pattern, plan, repeatIndex } | null
  cooldowns;                       // Map attackId → seconds left
  staggerTime; revived;            // revived: zombie already used Rise Again
  update(step, world)
}
export class MobAI { constructor(mob, rng); update(step, world); chooseAttack(world) /* rule in 04 §2 */ }
export const MOB_DEFS = [ /* the three MobDefs from 06-mobs.md */ ];
export function scaledDef(def, level) // → new frozen def with hp/speed/tells/cycle scaled
// phases.js
export function checkPhase(mob)       // → MobPhase | null when HP crossed the next threshold
export function applyPhase(mob, phase) // enable/disable attacks, set params, cycleMul, speedMul
```
The AI states (`intro, move, telegraph, locked, active, recover, stagger, roar, down, blink, dead`)
are one handler object each inside `mob-ai.js`, like `player-states.js`. Split into
`mob-states.js` if the file passes 300 lines.

### mobs/attacks/*.js — the AttackPattern interface
```js
/** @type {AttackPattern} */
export const lunge = {
  id: 'lunge',
  plan(mob, target, world)            // → AttackPlan: locks/aims, returns telegraph shape data
  updateTelegraph(plan, mob, target, t) // tracks target until lockAt, updates telegraph data
  execute(plan, mob, world)           // spawns AttackInstance(s)/projectiles; returns active duration
  updateActive(plan, mob, step, world)// e.g. move the mob along the lunge line
};
// index.js
export const ATTACKS = Object.freeze({ slam, lunge, volley, swipe, lob });
```
A pattern never reads a mob's name: everything mob-specific comes in through `AttackDef.params`.
That is what lets three mobs share five patterns.

### mobs/abilities/blink.js
```js
export const blink = { canStart(mob, world), start(mob, world, rng) /* picks a spot ≥ minDistance away */, update(mob, step, world) }
```

### combat/hazards.js
```js
export class Hazard { id; x; y; radius; duration; t; tick; tickTimer; damage; sprite; ownerId }
export class Hazards { spawn(opts); update(step, world, resolver); clear(); *[Symbol.iterator]() }
```
Damage from hazards still goes through the resolver (`resolver.applyHazard(hazard, player)`), so
the resolver stays the only place where health changes.

### combat/attack-instance.js
```js
export class AttackInstance {
  id; ownerId; kind;               // 'lunge'|'slam'|'volley'|'strike'|'skill'
  team;                            // 'mob' | 'player' (who it hurts: the other team)
  shape;                           // Shape (circle | capsule), may follow the owner
  damage; knockback; big;          // numbers from the attack def
  activeFrom; activeTo;            // sim times
  hitIds;                          // Set of actor ids already hit (each instance hits once per target)
  isActive(now)
}
```

### combat/resolver.js — the single place where hits happen
```js
export function resolve(world, bus, now)  // runs all checks for this step, emits events
```
Contains the Perfect Dodge rule (`04-gameplay-spec.md §3`). Nothing else in the codebase changes
health. That makes every damage bug findable in one file.

### combat/shapes.js
`circle(x,y,r)`, `capsule(x1,y1,x2,y2,r)`, `hits(shape, x, y, r)`. Shapes are plain data so
lane B can draw the same shape the resolver tests (telegraph = honest hitbox).

### projectiles/projectile.js + projectile-pool.js
```js
export class Projectile { id; x; y; vx; vy; radius; damage; team; alive; age; maxAge }
export class ProjectilePool { spawn(opts) /* → Projectile */; update(step, bounds); *[Symbol.iterator](); clear() }
```
Pool size 64. Projectiles die on hit, at the arena edge, or after `maxAge`.

### rounds.js
```js
export class RoundDirector { index; current(); update(step); startRun(); onMobDead() }
```
Order: `MOB_DEFS[0..n-1]`, then loop with `level = floor(index / n)` scaling.

### score.js
```js
export class Score { kills; perfects; time; best; update(step); get view() /* ScoreView */ }
```
Emits `score:changed` only when a value changes (not every frame); `time` is read, not evented.

### tuning.js
`export const TUNING = Object.freeze({ player: {...}, perfect: {...}, skill: {...}, strike: {...}, mob: {...}, rounds: {...}, flow: {...} })`.
Values in `04-gameplay-spec.md §6`.

---

## src/fx/ (B) — Phaser 4.2.1

Phaser owns the canvas, the frame loop, sprites, particles, camera and filters. Rules:
- **One Phaser game, one world scene** (`WorldScene`). The HUD and menus are DOM (lane C), not Phaser.
- **Phaser drives the frame:** `WorldScene.update(time, delta)` calls the `frame(realDt)` function
  from `main.js` (`fx.start(frame)`). The game simulation never runs inside Phaser's own systems.
- **Phaser keyboard is off** (`input: { keyboard: false }`): `core/input.js` owns keys. Phaser 4.2.1
  skips keyboard events another listener already `preventDefault`-ed, so both at once would break.
- **Phaser audio is off** (`audio: { noAudio: true }`): lane C plays sound with its own WebAudio player.
- **No Arcade/Matter physics.** Movement and collision are lane A's job in `src/game`.
- `pixelArt: true` (nearest filtering + `roundPixels`). World coordinates are already y-down: no conversion.
- Depth = `layer x 10000 + y` (y-sort inside a layer), layers from `core/config.js`.
- Phaser 4 changed effects: use **filters** (`obj.enableFilters()`, `camera.filters`), not v3
  `preFX`/`postFX`; tint fill is `setTint(c).setTintMode(Phaser.TintModes.FILL)`.
- Load the gamedev skill `phaser-core` before writing fx code.

### fx.js — facade (exists, skeleton)
```js
export class Fx {
  constructor({ parent, game, bus, clock })
  load()                           // → Promise: creates Phaser.Game + WorldScene; resolves in scene.create
  start(frameFn)                   // WorldScene.update calls frameFn(realDt) every rendered frame
  update(realDt, simDt)            // sync views to game.world (read-only)
  render()                         // no-op: Phaser renders after update
}
```

### world-scene.js
`export class WorldScene extends Phaser.Scene` — `preload()` loads the manifest assets (via
`assets.js`), `create()` builds the arena and views, `update()` forwards to the frame function.

### assets.js
```js
export function queueManifest(scene, manifest)  // load.spritesheet per sprite key; anims created in create()
export function createAnims(scene, manifest)     // anims named '<spriteKey>:<anim>', e.g. 'mob.slime:telegraph'
export function hasTexture(scene, key)           // false → views draw a coloured placeholder rectangle
```

### views/ — one view class per entity type
```js
export class ViewSystem { constructor(scene, game); update(realDt, simDt) } // diff live ids → create/destroy views
export class PlayerView { constructor(scene); sync(player, dt); flash(s); squash(sx, sy, s); destroy() }
export class MobView    { constructor(scene, mob); sync(mob, dt); flash(s); squash(sx, sy, s); destroy() }
// projectile-view.js, telegraph-view.js (Graphics shapes from TelegraphView.shape, fill = t / duration),
// hazard-view.js, shadow.js (ellipse at (x, y), sprite drawn at y - z), arena-view.js (wall, gate, crowd)
```
Views **read** entity fields (x, y, z, state, stateTime, facing, invulnTime, aiState) and choose
animations. They never write game state.

### particles.js
`export class Particles { constructor(scene); emit(presetName, x, y, opts); clear() }` — one
Phaser `ParticleEmitter` per preset, created once and reused (`emitter.explode(count, x, y)`).
Presets in `fx/tuning.js`.

### float-text.js
`export class FloatText { constructor(scene); spawn(text, x, y, style) }` — pooled
`BitmapText`/`Text` for damage numbers, "PERFECT!", "SKILL READY", tweened up and faded.

### camera-fx.js
`export class CameraFx { constructor(scene); shake(trauma); punchZoom(amount, s); flash(color, s); update(realDt) }`
Wraps `camera.shake`, `camera.zoomTo`, `camera.flash`. Runs in real time (keeps shaking in hitstop).

### post.js
`export class Post { constructor(scene); vignette(color, strength, s); chroma(amount, s); desaturate(amount, s) }`
Phaser 4 camera filters. If a filter is unavailable, the method is a no-op (never crash).

### juice.js — the event → effect table
```js
export function installJuice({ bus, clock, particles, floatText, cameraFx, post, views })
```
The **only** file that maps gameplay moments to effects. Every row of the juice table in
`04-gameplay-spec.md §7` is one handler here. Numbers come from `fx/tuning.js`. Hitstop and
slow-mo are `clock.hitstop()` / `clock.slowmo()` (core), not Phaser time scale.

---

## src/ui/ + src/sdk/ (C)

### ui.js — facade
`export class Ui { constructor({ root, game, bus, input }); async load(); update(realDt) }`

### hud.js
`export class Hud { constructor(root); update(game) }` — DOM: player HP bar, Focus pips,
mob name + level + HP bar, kills / perfects / time. Writes to the DOM **only when a value
changed** (cache last values). Pops pips on `player:focus`, shakes the HP bar on `player:hurt`.

### screens.js
`export class Screens { constructor(root, bus); show(flowState) }` — title, how-to-play,
pause, game over (score, best, seed, "press Enter"). Buttons emit `ui:start`, `ui:restart`,
`ui:pauseToggle`. Reacts to `game:state`.

### audio.js
```js
export class AudioPlayer {
  async load(manifest)             // decodes buffers; missing files are skipped
  unlock()                         // on first pointer/key (browser autoplay rules)
  play(key, { pitch = 1, volume = 1 } = {})
  music(key); setMuted(m); suspend(); resume()
}
```
Plus an event → sound table (like `juice.js`). Suspends on `sdk:pause` and on `game:state → paused`.

### save.js
`export const save = { getBest(), setBest(n), getMuted(), setMuted(b) }` — localStorage, every
access in try/catch, works with storage blocked (returns defaults).

### touch.js (stretch)
On-screen stick + 3 buttons, calls `input.setVirtualMove/setVirtual`. Shown only on touch devices.

### sdk/gamepix.js
```js
export function initGamePix({ bus }) // no-op if the SDK is not on the page
```
Maps the GamePix SDK's pause/resume callbacks to `sdk:pause` / `sdk:resume`, reports loading done
and game start / game over if the SDK asks for them. **Read the GamePix SDK docs when building
this task; do not invent SDK method names.** Also handles iframe focus: click on the canvas
focuses the game.
