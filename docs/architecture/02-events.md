# 02 — Events contract

`src/core/events.js` must contain exactly these names. `scripts/check.mjs` fails a PR that emits
or listens to a name that is not in the file.

Rules:
- **Events are for moments, not state.** Positions, HP and timers are read from the world every
  frame; an event says "this just happened".
- Payloads are **plain data** (numbers, strings, booleans). Never pass an entity object: listeners
  must not be able to change game state.
- Positions are world pixels (y-down). `id` is the entity id from `world.nextId()`.
- Gameplay emits during `game.update`, synchronously. Listeners must be cheap and must not emit
  gameplay events back.
- Add new events; don't rename existing ones (see README §6).

## Flow and run

| Name | Emitted by | Payload | Typical listeners |
|---|---|---|---|
| `game:boot` | main | `{}` | ui (title), sdk |
| `game:state` | game/flow | `{ from, to }` | ui/screens, ui/audio (music), fx (dim on pause) |
| `run:start` | game/flow | `{ runIndex, seed }` | fx (clear), ui (reset HUD) |
| `run:end` | game/flow | `{ won, roundsCleared, perfects, time, best, isNewBest, seed }` (`won` = beat all 3 rounds) | ui/screens, ui/save, sdk |
| `round:intro` | game/rounds | `{ index, mobId, name, level }` | ui ("A WILD … APPEARS"), fx (spawn effect), audio |
| `round:clear` | game/rounds | `{ index, mobId }` | ui, fx, audio |

## Player

| Name | Emitted by | Payload | Typical listeners |
|---|---|---|---|
| `player:dodge` | player | `{ x, y, dirX, dirY }` | fx (dust, squash, trail on), audio (whoosh) |
| `player:stamina` | player/stamina | `{ charges, max, progress }` (on every charge change: dodge spends, Perfect Dodge refunds, regen) | ui (dodge pips), fx (optional pip flash) |
| `player:dodgeEnd` | player | `{ x, y }` | fx (trail off) |
| `player:perfectDodge` | combat/resolver | `{ x, y, attackKind, focus, focusMax }` | fx (slow-mo, chroma, ring, "PERFECT!"), audio (chime pitched by focus), ui (pip pop) |
| `player:focus` | player/focus | `{ value, max, full }` | ui (pips), fx (aura when full), audio ("ready" sting when full) |
| `player:strike` | player | `{ x, y, angle }` | fx (slash arc), audio |
| `player:skill` | player | `{ x, y, radius }` | fx (zoom punch, flash, shockround), audio |
| `player:skillDenied` | player | `{ x, y, reason }` (`'noFocus'`) | fx (small "need 3 Focus" text), audio (bonk) |
| `player:hurt` | combat/resolver | `{ x, y, damage, hp, maxHp, attackKind, fromX, fromY }` | fx (red vignette, shake, hitstop), ui (bar shake), audio |
| `player:heal` | player | `{ amount, hp, maxHp }` | fx (green sparkle), ui |
| `player:dead` | combat/resolver | `{ x, y }` | fx (slow-mo, burst), audio |

## Mob

| Name | Emitted by | Payload | Typical listeners |
|---|---|---|---|
| `mob:spawn` | game/rounds | `{ id, mobId, x, y }` | fx (entrance), audio (cry) |
| `mob:telegraph` | mob-ai | `{ id, attackId, attackKind, duration, shape, repeatIndex }` | fx (wind-up pose, rim flash), audio (wind-up) |
| `mob:telegraphLock` | mob-ai | `{ id, attackId, attackKind }` | fx (outline turns red), audio (tick) |
| `mob:attack` | mob-ai | `{ id, attackId, attackKind, x, y, repeatIndex }` | fx (lunge streak / slam quake / volley muzzle), audio |
| `mob:hit` | combat/resolver | `{ id, x, y, damage, hp, maxHp, big, source }` (`source`: `'strike'`/`'skill'`) | fx (hitstop, white flash, sparks, number), ui (bar), audio |
| `mob:stagger` | combat/resolver, attacks/lunge | `{ id, duration, reason }` (`'skill'`/`'wall'`) | fx (dizzy stars), audio, crowd (laughs on `wall`) |
| `mob:land` | attacks/slam (jump) | `{ id, x, y }` | fx (squash, dust ring), audio (splat) |
| `mob:phase` | mob-ai | `{ id, mobId, phase }` | fx (roar shockwave, screen pulse), ui ("ENRAGED" banner), audio (roar), crowd |
| `mob:down` | combat/resolver | `{ id, mobId, x, y, duration }` (zombie first "death") | fx (fall, dust), audio, crowd (gasp) |
| `mob:rise` | mob-ai | `{ id, mobId, hp, maxHp }` | fx (rise glow), ui (bar refills), audio |
| `mob:blinkStart` | abilities/blink | `{ id, fromX, fromY, toX, toY, duration }` | fx (shimmer at both spots), audio |
| `mob:blinkEnd` | abilities/blink | `{ id, x, y }` | fx (sparkle burst) |
| `mob:dead` | combat/resolver | `{ id, mobId, x, y }` | fx (burst, slow-mo), ui, audio (faint jingle) |

## Projectiles and hazards

| Name | Emitted by | Payload | Typical listeners |
|---|---|---|---|
| `projectile:spawn` | attacks/volley | `{ id, x, y, vx, vy, radius }` | audio (pew); views create sprites from the pool, not from this |
| `projectile:end` | projectile-pool / resolver | `{ id, x, y, reason }` (`'hit'`/`'wall'`/`'expired'`/`'cleared'`/`'landed'`) | fx (puff / bubble pop / potion shatter) |
| `hazard:spawn` | attacks/lob | `{ id, x, y, radius, duration }` | fx (puddle splash), audio (sizzle loop on) |
| `hazard:end` | world | `{ id }` | fx (puddle fade), audio (sizzle off) |

## Score

| Name | Emitted by | Payload | Typical listeners |
|---|---|---|---|
| `score:changed` | game/score | `{ roundsCleared, perfects }` | ui (counter bump) |

## Intents from UI and SDK (the only way C talks to gameplay)

| Name | Emitted by | Payload | Handled by |
|---|---|---|---|
| `ui:start` | ui/screens | `{}` | game/flow (title → intro) |
| `ui:restart` | ui/screens | `{}` | game/flow (gameover → intro, new run) |
| `ui:pauseToggle` | ui/screens, touch | `{}` | game/flow |
| `ui:mute` | ui | `{ muted }` | ui/audio (also from the `mute` input action) |
| `sdk:pause` | sdk/gamepix, window blur | `{ reason }` | game/flow (→ paused), ui/audio (suspend) |
| `sdk:resume` | sdk/gamepix | `{}` | ui/audio (resume). Flow stays paused until the player presses resume. |

## `src/core/events.js` shape

```js
export const EVENTS = Object.freeze({
  GAME_BOOT: 'game:boot', GAME_STATE: 'game:state', RUN_START: 'run:start', RUN_END: 'run:end',
  ROUND_INTRO: 'round:intro', ROUND_CLEAR: 'round:clear',
  PLAYER_DODGE: 'player:dodge', PLAYER_DODGE_END: 'player:dodgeEnd', PLAYER_PERFECT_DODGE: 'player:perfectDodge',
  PLAYER_FOCUS: 'player:focus', PLAYER_STRIKE: 'player:strike', PLAYER_SKILL: 'player:skill',
  PLAYER_SKILL_DENIED: 'player:skillDenied', PLAYER_HURT: 'player:hurt', PLAYER_HEAL: 'player:heal', PLAYER_DEAD: 'player:dead',
  MOB_SPAWN: 'mob:spawn', MOB_TELEGRAPH: 'mob:telegraph', MOB_TELEGRAPH_LOCK: 'mob:telegraphLock',
  MOB_ATTACK: 'mob:attack', MOB_HIT: 'mob:hit', MOB_STAGGER: 'mob:stagger', MOB_DEAD: 'mob:dead',
  MOB_LAND: 'mob:land', MOB_PHASE: 'mob:phase', MOB_DOWN: 'mob:down', MOB_RISE: 'mob:rise',
  MOB_BLINK_START: 'mob:blinkStart', MOB_BLINK_END: 'mob:blinkEnd',
  PROJECTILE_SPAWN: 'projectile:spawn', PROJECTILE_END: 'projectile:end', HAZARD_SPAWN: 'hazard:spawn', HAZARD_END: 'hazard:end',
  SCORE_CHANGED: 'score:changed',
  UI_START: 'ui:start', UI_RESTART: 'ui:restart', UI_PAUSE_TOGGLE: 'ui:pauseToggle', UI_MUTE: 'ui:mute',
  SDK_PAUSE: 'sdk:pause', SDK_RESUME: 'sdk:resume',
});
```
Code uses the constants (`bus.emit(EVENTS.PLAYER_HURT, …)`). The check script also accepts the
string literals, but constants catch typos at import time.
