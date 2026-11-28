// volley: projectiles in a fan toward the player (count/spread), or a full ring (params.ring).
// Optional homing, bob and maxAge. The telegraph is a 'rays' shape (telegraph-only, not a hitbox).
import { TAU } from '../../../core/math.js';

/** @type {import('./index.js').AttackPattern} */
export const volley = {
  kind: 'volley',

  plan(mob, atk, target) {
    const p = atk.params;
    return {
      shape: {
        type: 'rays', x: mob.x, y: mob.y, angle: Math.atan2(target.y - mob.y, target.x - mob.x),
        count: p.count, spread: p.spread ?? 0, ring: Boolean(p.ring), length: 60,
      },
    };
  },

  aim(plan, mob, atk, target) {
    const s = plan.shape;
    s.x = mob.x;
    s.y = mob.y;
    s.angle = Math.atan2(target.y - mob.y, target.x - mob.x);
  },

  execute(plan, mob, atk, world) {
    const p = atk.params;
    const s = plan.shape;
    for (let i = 0; i < p.count; i++) {
      const a = p.ring ? s.angle + (i * TAU) / p.count : s.angle + (i - (p.count - 1) / 2) * (p.spread ?? 0);
      world.projectilePool.spawn({
        id: world.nextId(), x: mob.x, y: mob.y, vx: Math.cos(a) * p.speed, vy: Math.sin(a) * p.speed,
        radius: p.radius, team: 'mob', damage: atk.damage, knockback: atk.knockback, kind: 'volley', attackId: atk.id,
        sprite: p.sprite, homing: p.homing ?? null, maxAge: p.maxAge ?? 6, bob: p.bob ?? 0,
      });
    }
  },

  updateActive() {
    return true;
  },
};
