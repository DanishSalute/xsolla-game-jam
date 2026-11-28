// The simulation world: entities, active attacks, the fixed update order.
// Update order is documented in docs/architecture/01-modules.md (World); don't reorder it.
import { WORLD } from '../core/config.js';
import { clamp } from '../core/math.js';
import { Player } from './player/player.js';

export class World {
  /** @param {{ bus: import('../core/events.js').EventBus, rng: import('../core/rng.js').Rng }} deps */
  constructor({ bus, rng }) {
    this.bus = bus;
    this.rng = rng;
    this.bounds = WORLD.ARENA;
    /** Simulation seconds since the run started (fixed steps). */
    this.time = 0;
    this._nextId = 1;
    const b = this.bounds;
    this.player = new Player({ id: this.nextId(), x: b.x + b.w * 0.3, y: b.y + b.h * 0.55, bus });
    /** @type {import('./mobs/mob.js').Mob|null} one mob per round (task 9) */
    this.mob = null;
    this.projectiles = [];
    /** @type {import('../core/types.js').TelegraphView[]} */
    this.telegraphs = [];
    /** @type {import('../core/types.js').HazardView[]} */
    this.hazards = [];
    /** Active attack specs. Task 8 turns these into AttackInstances checked by the resolver. */
    this.attacks = [];
  }

  nextId() {
    return this._nextId++;
  }

  /**
   * Register an attack hitbox for the resolver.
   * @param {{ ownerId: number, team: 'player'|'mob', kind: string, shape: import('../core/types.js').Shape,
   *           damage: number, knockback: number, big: boolean, duration: number, [key: string]: any }} spec
   */
  spawnAttack(spec) {
    const attack = { ...spec, id: this.nextId(), activeFrom: this.time, activeTo: this.time + spec.duration, hitIds: new Set() };
    this.attacks.push(attack);
    return attack;
  }

  /** @param {number} step @param {import('../core/input.js').Input} input */
  update(step, input) {
    this.time += step;
    // 1. player  2. mob (task 9)  3. projectiles (task 9)  4. resolver (task 8)
    this.player.update(step, input, this);
    // 5. drop expired attacks (in place, no allocation)
    let w = 0;
    for (const a of this.attacks) if (a.activeTo > this.time) this.attacks[w++] = a;
    this.attacks.length = w;
  }

  /** Keep an actor's body inside the arena floor. @param {{x: number, y: number, radius: number}} actor */
  clampToArena(actor) {
    const b = this.bounds;
    actor.x = clamp(actor.x, b.x + actor.radius, b.x + b.w - actor.radius);
    actor.y = clamp(actor.y, b.y + actor.radius, b.y + b.h - actor.radius);
  }
}
