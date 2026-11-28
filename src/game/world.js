// The simulation world: entities, active attacks, the fixed update order.
// Update order is documented in docs/architecture/01-modules.md (World); don't reorder it.
import { WORLD } from '../core/config.js';
import { inArena, clampToStadium } from './arena.js';
import { Player } from './player/player.js';
import { AttackInstance } from './combat/attack-instance.js';
import { resolve } from './combat/resolver.js';
import { ProjectilePool } from './projectiles/projectile-pool.js';
import { Hazards } from './combat/hazards.js';
import { Mob } from './mobs/mob.js';
import { getMobDef, scaledDef } from './mobs/defs.js';
import { EVENTS } from '../core/events.js';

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
    /** @type {Mob|null} one mob per round */
    this.mob = null;
    this.projectilePool = new ProjectilePool(bus);
    /** Live projectiles (read API). Same array the pool manages. */
    this.projectiles = this.projectilePool.live;
    /** @type {import('../core/types.js').TelegraphView[]} */
    this.telegraphs = [];
    this.hazardSystem = new Hazards(bus);
    /** @type {import('../core/types.js').HazardView[]} live puddles (read API), managed by hazardSystem */
    this.hazards = this.hazardSystem.live;
    /** @type {AttackInstance[]} live hitboxes, checked by the resolver every step */
    this.attacks = [];
    /** Debug: mob attacks never hurt (window.__jam.cheat.godMode). */
    this.godMode = false;
  }

  nextId() {
    return this._nextId++;
  }

  /**
   * Register a hitbox for the resolver. See AttackInstance for the spec fields.
   * @param {ConstructorParameters<typeof AttackInstance>[1]} spec
   * @returns {AttackInstance}
   */
  spawnAttack(spec) {
    const attack = new AttackInstance(this.nextId(), spec, this.time);
    this.attacks.push(attack);
    return attack;
  }

  /**
   * Bring a mob into the arena through the gate (top centre).
   * @param {string} mobId 'slime' | 'zombie' | 'witch' @param {number} [level] endless scaling
   */
  spawnMob(mobId, level = 0) {
    const b = this.bounds;
    const def = scaledDef(getMobDef(mobId), level);
    this.mob = new Mob({ id: this.nextId(), def, level, x: b.x + b.w / 2, y: b.y + def.radius + 6, world: this });
    this.bus.emit(EVENTS.MOB_SPAWN, { id: this.mob.id, mobId, x: this.mob.x, y: this.mob.y });
    return this.mob;
  }

  /** End of a round: drop mob projectiles, telegraphs, hazards and mob hitboxes. */
  clearRound() {
    this.projectilePool.clear('mob');
    this.telegraphs.length = 0;
    this.hazardSystem.clear();
    for (const a of this.attacks) if (a.team === 'mob') { a.activeTo = this.time; a.checked = true; }
  }

  /** @param {number} step @param {import('../core/input.js').Input} input */
  update(step, input) {
    this.time += step;
    // 1. player  2. mob  3. projectiles
    this.player.update(step, input, this);
    if (this.mob) this.mob.update(step, this);
    this.projectilePool.update(step, this);
    this.hazardSystem.update(step);
    // 4. every hit, Perfect Dodge and death
    resolve(this, this.bus);
    // 5. drop expired attacks and dead projectiles (in place, no allocation)
    let w = 0;
    for (const a of this.attacks) if (!a.isExpired(this.time)) this.attacks[w++] = a;
    this.attacks.length = w;
    this.projectilePool.sweep();
    if (this.mob?.removed) this.mob = null;
  }

  /** Keep an actor's body inside the arena floor (rounded corners). @param {{x: number, y: number, radius: number}} actor */
  clampToArena(actor) {
    clampToStadium(this.bounds, actor);
  }

  /** Is the point on the floor? `inset` shrinks it (an actor radius); negative grows it. */
  inArena(x, y, inset = 0) {
    return inArena(this.bounds, x, y, inset);
  }
}
