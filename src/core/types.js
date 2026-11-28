// Shared JSDoc types (contract). No runtime code.
// Source of truth: docs/architecture/03-types-and-data.md. Any field not listed in the Read API
// below is private to lane A and may change without notice.

/** @typedef {'boot'|'title'|'intro'|'fighting'|'between'|'paused'|'gameover'|'victory'} FlowState */
/** @typedef {'player'|'mob'} Team */
/** Pattern names (mob attacks) plus the player's two attack kinds.
 * @typedef {'lunge'|'slam'|'volley'|'swipe'|'lob'|'strike'|'skill'} AttackKind */

/** @typedef {{ type: 'circle', x: number, y: number, r: number }} CircleShape */
/** @typedef {{ type: 'capsule', x1: number, y1: number, x2: number, y2: number, r: number }} CapsuleShape */
/** @typedef {CircleShape|CapsuleShape} Shape */
/** Telegraph-only shape for volleys: rays from (x, y). Not a hitbox (projectiles are).
 * @typedef {{ type: 'rays', x: number, y: number, angle: number, count: number, spread: number, ring: boolean, length: number }} RaysShape */

// ---------- Read API: what lanes B and C may read every frame ----------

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
 * @property {string} state        state name (04-gameplay-spec)
 * @property {number} stateTime    seconds in the current state
 * @property {number} invulnTime   > 0 while invulnerable (views blink)
 * @property {{ current: number, max: number, ratio: number }} health
 */

/** @typedef {ActorView & {
 *   focus: { value: number, max: number, isFull: boolean },
 *   stamina: { charges: number, max: number, progress: number },
 *   dodge: { active: boolean, dirX: number, dirY: number },
 * }} PlayerView */

/** @typedef {ActorView & {
 *   mobId: string, name: string, title: string, level: number, sprite: string, color: string,
 *   phase: number,
 *   attackId: string|null,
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

/** What `game.world` exposes to lanes B and C.
 * @typedef {Object} WorldView
 * @property {PlayerView} player
 * @property {MobView|null} mob
 * @property {Iterable<ProjectileView>} projectiles
 * @property {TelegraphView[]} telegraphs
 * @property {HazardView[]} hazards
 * @property {{ x: number, y: number, w: number, h: number }} bounds
 */

// ---------- Gameplay data (lane A) ----------

/** @typedef {{ amount: number, kind: AttackKind, sourceId: number, fromX: number, fromY: number,
 *              knockback: number, big: boolean }} DamageInfo */

/** @typedef {Object} AttackDef
 * @property {string} id
 * @property {AttackKind} kind
 * @property {'basic'|'skill'} role
 * @property {number} [phase]
 * @property {number} [weight]
 * @property {number} [cooldown]
 * @property {{min: number, max: number}} range
 * @property {number} tell
 * @property {number} recover
 * @property {number} [repeat]
 * @property {number} [repeatTellScale]
 * @property {number} damage
 * @property {number} knockback
 * @property {Object} params
 */

/** @typedef {{ at: number|'revive', cycleMul: number, speedMul: number,
 *              enable?: string[], disable?: string[], set?: Object<string, number> }} MobPhase */

/** @typedef {Object} MobDef
 * @property {string} id
 * @property {string} name
 * @property {string} title
 * @property {string} sprite
 * @property {string} color
 * @property {number} hp
 * @property {number} radius
 * @property {number} speed
 * @property {number} keepDistance
 * @property {number} hover
 * @property {'hop'|'walk'|'float'} move
 * @property {number} cycle
 * @property {number} lockAt
 * @property {MobPhase[]} phases
 * @property {{hpRatio: number, downTime: number}} [revive]
 * @property {{triggerDistance: number, cooldown: number, shimmer: number, minDistance: number}} [blink]
 * @property {AttackDef[]} attacks
 */

export {};
