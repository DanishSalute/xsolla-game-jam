// Pooled projectiles (bubbles, magic balls). `live` is what world.projectiles points to.
// Read API per projectile: ProjectileView in src/core/types.js.
import { EVENTS } from '../../core/events.js';
import { turnToward } from '../../core/math.js';

const tmp = { x: 0, y: 0 };

export class ProjectilePool {
  /** @param {import('../../core/events.js').EventBus} bus */
  constructor(bus) {
    this.bus = bus;
    /** Live projectiles (iterable read API). */
    this.live = [];
    this.free = [];
  }

  /**
   * @param {{ id: number, x: number, y: number, vx: number, vy: number, radius: number, team: 'player'|'mob',
   *           damage: number, knockback: number, kind: string, attackId: string, sprite: string,
   *           homing?: {turnRate: number, time: number}|null, maxAge?: number, bob?: number }} o
   */
  spawn(o) {
    const p = this.free.pop() ?? {};
    p.id = o.id; p.x = o.x; p.y = o.y; p.z = 4; p.vx = o.vx; p.vy = o.vy; p.radius = o.radius;
    p.team = o.team; p.damage = o.damage; p.knockback = o.knockback; p.kind = o.kind; p.attackId = o.attackId;
    p.sprite = o.sprite; p.homing = o.homing ?? null; p.maxAge = o.maxAge ?? 6; p.bob = o.bob ?? 0;
    p.age = 0; p.alive = true; p.resolved = false;
    this.live.push(p);
    this.bus.emit(EVENTS.PROJECTILE_SPAWN, { id: p.id, x: p.x, y: p.y, vx: p.vx, vy: p.vy, radius: p.radius });
    return p;
  }

  /** Move, steer, expire. @param {number} step @param {import('../world.js').World} world */
  update(step, world) {
    const b = world.bounds;
    const target = world.player;
    for (const p of this.live) {
      if (!p.alive) continue;
      p.age += step;
      if (p.homing && p.age <= p.homing.time && target.state !== 'dead') {
        turnToward(tmp, p.vx, p.vy, Math.atan2(target.y - p.y, target.x - p.x), p.homing.turnRate * step);
        p.vx = tmp.x; p.vy = tmp.y;
      }
      p.x += p.vx * step;
      p.y += p.vy * step;
      if (p.bob) p.z = 4 + Math.sin(p.age * 6) * p.bob;
      const out = p.x < b.x - p.radius || p.x > b.x + b.w + p.radius || p.y < b.y - p.radius || p.y > b.y + b.h + p.radius;
      if (out || p.age >= p.maxAge) this.kill(p, out ? 'wall' : 'expired');
    }
  }

  /** @param {string} reason 'hit' | 'wall' | 'expired' | 'cleared' */
  kill(p, reason) {
    if (!p.alive) return;
    p.alive = false;
    this.bus.emit(EVENTS.PROJECTILE_END, { id: p.id, x: p.x, y: p.y, reason });
  }

  /** Recycle dead projectiles (in place, no allocation). */
  sweep() {
    let w = 0;
    for (const p of this.live) {
      if (p.alive) this.live[w++] = p;
      else this.free.push(p);
    }
    this.live.length = w;
  }

  /** Kill every projectile of a team (phase roar, round end). @param {'player'|'mob'} [team] */
  clear(team) {
    for (const p of this.live) if (!team || p.team === team) this.kill(p, 'cleared');
    this.sweep();
  }
}
