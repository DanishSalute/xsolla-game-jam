// A mob: an Actor driven by MobAI and its MobDef data. Read API: MobView in src/core/types.js.
// Resolver hooks (combat/resolver.js): canBeHit, applyStagger, onHit, onKilled.
import { Actor } from '../actor/actor.js';
import { MobAI } from './mob-ai.js';

/** States in which the mob can't be damaged. */
const NO_HIT = new Set(['intro', 'roar', 'down', 'blink', 'dead']);

export class Mob extends Actor {
  /**
   * @param {{ id: number, def: import('../../core/types.js').MobDef, level?: number, x: number, y: number,
   *           world: import('../world.js').World }} opts  `def` must be this mob's own copy (scaledDef)
   */
  constructor({ id, def, level = 0, x, y, world }) {
    super({ id, kind: 'mob', x, y, radius: def.radius, hp: def.hp });
    this.def = def;
    this.mobId = def.id;
    this.name = def.name;
    this.title = def.title;
    this.sprite = def.sprite;
    /** Placeholder + particle colour (read API). */
    this.color = def.color;
    this.level = level;
    this.phase = 1;
    /** Attack ids usable right now (phases enable/disable them). */
    this.enabled = new Set(def.attacks.filter((a) => (a.phase ?? 1) <= 1).map((a) => a.id));
    this.cycleMul = 1;
    this.speedMul = 1;
    /** attackId -> seconds until the skill is ready */
    this.cooldowns = new Map();
    this.staggerTime = 0;
    this.revived = false;
    /** Set by the AI after the death animation; World then drops the mob. */
    this.removed = false;
    this.attackId = null;
    this.attackKind = null;
    this.z = def.hover;
    this.world = world;
    this.ai = new MobAI(this, world.rng, world.bus);
    this.ai.start(world);
  }

  /** Read API alias: the AI state is the actor state. */
  get aiState() { return this.state; }

  get canBeHit() { return !NO_HIT.has(this.state); }

  /** @param {number} seconds */
  applyStagger(seconds) { this.ai.stagger(seconds, this.world); }

  onHit(res, attack, world) { this.ai.onHit(res, attack, world); }

  /** @returns {'dead'|'down'} */
  onKilled(world) { return this.ai.onKilled(world); }

  /** @param {number} step @param {import('../world.js').World} world */
  update(step, world) {
    super.update(step);
    this.ai.update(step, world);
    world.clampToArena(this);
  }
}
