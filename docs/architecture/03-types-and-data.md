# 03 — Shared types and data formats (contract)

These typedefs go into `src/core/types.js` as JSDoc. Every lane annotates its public API with them,
so each agent sees the same shapes without reading the other lanes' code.

## Core types

```js
/** @typedef {'boot'|'title'|'intro'|'fighting'|'between'|'paused'|'gameover'|'victory'} FlowState */
/** @typedef {'player'|'mob'} Team */
/** Pattern names (mob attacks) plus the player's two attack kinds.
 * @typedef {'lunge'|'slam'|'volley'|'swipe'|'lob'|'strike'|'skill'} AttackKind */

/** @typedef {{ type: 'circle', x: number, y: number, r: number }} CircleShape */
/** @typedef {{ type: 'capsule', x1: number, y1: number, x2: number, y2: number, r: number }} CapsuleShape */
/** @typedef {CircleShape|CapsuleShape} Shape */
/** Telegraph-only shape for volleys: rays from (x, y). Not a hitbox (projectiles are).
 * @typedef {{ type: 'rays', x: number, y: number, angle: number, count: number, spread: number, ring: boolean, length: number }} RaysShape */
```

## Read API (what lanes B and C may read every frame)

Any field not listed here is private to lane A and may change without notice.

```js
/** Common to Player and Mob.
 * @typedef {Object} ActorView
 * @property {number} id
 * @property {'player'|'mob'} kind
 * @property {number} x            world px, y-down
 * @property {number} y
 * @property {number} z            height above the floor (jumps, hover); the shadow stays at y
 * @property {number} radius
 * @property {number} facingX      unit vector
 * @property {number} facingY
 * @property {string} state        see 04-gameplay-spec state names
 * @property {number} stateTime    seconds in current state
 * @property {number} invulnTime   > 0 while invulnerable (views blink)
 * @property {{ current: number, max: number, ratio: number }} health
 */

/** @typedef {ActorView & {
 *   focus: { value: number, max: number, isFull: boolean },
 *   dodge: { active: boolean, dirX: number, dirY: number },
 * }} PlayerView */

/** @typedef {ActorView & {
 *   mobId: string, name: string, title: string, level: number, sprite: string, color: string,
 *   phase: number,                      // 1, then 2 after the phase change
 *   attackId: string|null,              // current attack id from MobDef.attacks, if any
 *   attackKind: AttackKind|null,
 *   aiState: 'intro'|'move'|'telegraph'|'locked'|'active'|'recover'|'stagger'|'roar'|'down'|'blink'|'dead',
 *   staggerTime: number,
 * }} MobView */

/** @typedef {{ id: number, x: number, y: number, z: number, radius: number, vx: number, vy: number,
 *              team: Team, sprite: string }} ProjectileView */

/** A lingering damage zone (the witch's puddle).
 * @typedef {{ id: number, x: number, y: number, radius: number, t: number, duration: number, sprite: string }} HazardView */

/** A danger zone shown before an attack. The shape is the exact hitbox the resolver will test.
 * @typedef {{ id: number, ownerId: number, attackId: string, attackKind: AttackKind, shape: Shape|RaysShape,
 *             t: number, duration: number, locked: boolean, repeatIndex: number }} TelegraphView */

/** @typedef {{ roundsCleared: number, perfects: number, time: number, best: number }} ScoreView */
```

`game.world` exposes: `player` (PlayerView), `mob` (MobView | null),
`projectiles` (iterable of ProjectileView), `telegraphs` (TelegraphView[]), `hazards` (HazardView[]), `bounds`
(`{x, y, w, h}`). `game.state` is a FlowState, `game.score` a ScoreView.

## Gameplay data (lane A)

### DamageInfo (internal to A, documented so reviews can check it)
```js
/** @typedef {{ amount: number, kind: AttackKind, sourceId: number, fromX: number, fromY: number,
 *              knockback: number, big: boolean }} DamageInfo */
```

### AttackDef — one attack of one mob
```js
/** @typedef {Object} AttackDef
 * @property {string} id              unique within the mob, e.g. 'hopSlam'
 * @property {AttackKind} kind        which pattern runs it: 'slam'|'lunge'|'volley'|'swipe'|'lob'
 * @property {'basic'|'skill'} role   skills are tried first when ready
 * @property {number} [phase]         only usable from this phase on (default 1)
 * @property {number} [weight]        relative chance among usable basics (default 1)
 * @property {number} [cooldown]      seconds, skills only
 * @property {{min: number, max: number}} range   player distance where this attack may start
 * @property {number} tell            telegraph seconds
 * @property {number} recover         punish window after the attack, at least 0.35
 * @property {number} [repeat]        run the pattern N times in a row (combo)
 * @property {number} [repeatTellScale] tell multiplier for repeats 2..N
 * @property {number} damage
 * @property {number} knockback       px/s impulse
 * @property {Object} params          pattern-specific, see below
 */
```
Pattern params:
- `slam`: `{ radius, jump?: { peak, time } }` (with `jump`, the mob itself flies to the target)
- `lunge`: `{ speed, overshoot, maxLength, wallStagger? }` (ending in a wall staggers for `wallStagger` s)
- `volley`: `{ count, spread?, ring?, speed, radius, sprite, homing?: { turnRate, time }, bob?, maxAge? }`
- `swipe`: `{ reach, radius }` (circle `reach` px in front of the mob)
- `lob`: `{ radius, sprite, arcPeak, puddleRadius, puddleTime, puddleTick, puddleDamage }`

### MobDef
```js
/** @typedef {Object} MobDef
 * @property {string} id              stable key: 'slime' | 'zombie' | 'witch'
 * @property {string} name            'Slime'
 * @property {string} title           'The Warm-Up' (round banner)
 * @property {string} sprite          manifest key, e.g. 'mob.slime'
 * @property {string} color           placeholder + particle colour
 * @property {number} hp
 * @property {number} radius
 * @property {number} speed           px/s
 * @property {number} keepDistance    px it tries to keep from the player (0 = walks into you)
 * @property {number} hover           z height while idle (the witch floats)
 * @property {'hop'|'walk'|'float'} move   movement style (views pick animations from it)
 * @property {number} cycle           seconds from one attack start to the next
 * @property {number} lockAt          fraction of tell after which aim stops tracking
 * @property {MobPhase[]} phases
 * @property {{hpRatio: number, downTime: number}} [revive]   zombie "Rise Again"
 * @property {{triggerDistance: number, cooldown: number, shimmer: number, minDistance: number}} [blink]  witch
 * @property {AttackDef[]} attacks
 */
/** @typedef {{ at: number|'revive', cycleMul: number, speedMul: number,
 *              enable?: string[], disable?: string[], set?: Object<string, number> }} MobPhase */
```

The three mobs, with every number, are in **`06-mobs.md`**. That data block is copied into
`src/game/mobs/defs.js`.

Endless scaling (`scaledDef(def, level)`, level = loop count starting at 0):
`hp x 1.3^level`, every `tell x 0.9^level` (min 0.35), `cycle x 0.9^level` (min 1.2), `speed x 1.1^level`.

## Asset manifest (lane C writes, lane B and C read) — `assets/manifest.json`

```json
{
  "sprites": {
    "player":            { "src": "sprites/player.png", "frameW": 24, "frameH": 24,
                           "anims": { "idle": { "frames": [0,1], "fps": 4 }, "move": { "frames": [2,3,4,5], "fps": 10 },
                                      "dodge": { "frames": [6], "fps": 1 }, "strike": { "frames": [7,8], "fps": 16, "loop": false },
                                      "skill": { "frames": [9,10,11], "fps": 12, "loop": false },
                                      "hurt": { "frames": [12], "fps": 1 }, "dead": { "frames": [13], "fps": 1 } } },
    "mob.slime":         { "src": "sprites/slime.png", "frameW": 48, "frameH": 48,
                           "anims": { "idle": {"frames":[0,1],"fps":4}, "move": {"frames":[2,3],"fps":8},
                                      "telegraph": {"frames":[4],"fps":1}, "attack": {"frames":[5],"fps":1},
                                      "recover": {"frames":[6],"fps":1}, "stagger": {"frames":[7],"fps":1},
                                      "roar": {"frames":[8,9],"fps":8}, "dead": {"frames":[10],"fps":1},
                                      "land": {"frames":[11],"fps":1} } },
    "mob.zombie":        { "...": "base mob anims + rise" },
    "mob.witch":         { "...": "base mob anims + blink, cast" },
    "projectile.bubble":    { "src": "sprites/bubble.png", "frameW": 12, "frameH": 12, "anims": { "fly": { "frames": [0,1], "fps": 8 } } },
    "projectile.magicBall": { "src": "sprites/magic-ball.png", "frameW": 12, "frameH": 12, "anims": { "fly": { "frames": [0,1], "fps": 12 } } },
    "projectile.potion":    { "src": "sprites/potion.png", "frameW": 12, "frameH": 12, "anims": { "fly": { "frames": [0,1,2,3], "fps": 12 } } },
    "hazard.puddle":        { "src": "sprites/puddle.png", "frameW": 96, "frameH": 48, "anims": { "bubble": { "frames": [0,1,2], "fps": 6 } } },
    "arena.wall":  { "src": "sprites/arena-wall.png", "frameW": 480, "frameH": 48, "anims": { "still": { "frames": [0], "fps": 1 } } },
    "arena.gate":  { "src": "sprites/arena-gate.png", "frameW": 48, "frameH": 48, "anims": { "closed": { "frames": [0], "fps": 1 }, "open": { "frames": [1,2,3], "fps": 12, "loop": false } } },
    "arena.crowd": { "src": "sprites/crowd.png", "frameW": 480, "frameH": 32, "anims": { "idle": { "frames": [0,1], "fps": 3 }, "cheer": { "frames": [2,3], "fps": 10 } } },
    "arena.floor":       { "src": "sprites/arena.png", "frameW": 480, "frameH": 270, "anims": { "still": { "frames": [0], "fps": 1 } } }
  },
  "audio": {
    "sfx.dodge": "audio/dodge.ogg", "sfx.perfect": "audio/perfect.ogg", "sfx.strike": "audio/strike.ogg",
    "sfx.hitMob": "audio/hit.ogg", "sfx.hurt": "audio/hurt.ogg", "sfx.skill": "audio/skill.ogg",
    "sfx.telegraph": "audio/telegraph.ogg", "sfx.slam": "audio/slam.ogg", "sfx.volley": "audio/volley.ogg",
    "sfx.swipe": "audio/swipe.ogg", "sfx.potion": "audio/potion.ogg", "sfx.puddle": "audio/puddle.ogg",
    "sfx.blink": "audio/blink.ogg", "sfx.roar": "audio/roar.ogg", "sfx.rise": "audio/rise.ogg",
    "sfx.gate": "audio/gate.ogg", "sfx.crowdCheer": "audio/crowd-cheer.ogg", "sfx.crowdGasp": "audio/crowd-gasp.ogg",
    "sfx.crowdLaugh": "audio/crowd-laugh.ogg", "music.crowdLoop": "audio/crowd-loop.ogg",
    "sfx.faint": "audio/faint.ogg", "sfx.ui": "audio/ui.ogg",
    "music.fight": "audio/fight.ogg", "music.title": "audio/title.ogg"
  }
}
```

Contract parts: the **keys** (`player`, `mob.<id>`, `projectile.*`, `hazard.puddle`, `arena.*`, `sfx.*`,
`music.*`) and the **animation names** per sprite type. File paths and frame sizes may change
freely. Missing entries fall back to placeholders, so code can be written before art exists.

Animation names the views expect:
- player: `idle, move, dodge, strike, skill, hurt, dead`
- mob: `idle, move, telegraph, attack, recover, stagger, roar, dead` (+ slime `land`, zombie `rise`, witch `blink`, `cast`)
- projectile: `fly` · hazard: `bubble` · gate: `closed`, `open` · crowd: `idle`, `cheer`

Sprite sheets: one horizontal strip per character, frames left to right, transparent background
(generate on a flat magenta `#FF00FF` background and key it out). Player faces right; views flip
for left.
