// lunge: a lane from the mob toward the player (+ overshoot); the mob runs it and its body is the hitbox.
// Ending in a wall with params.wallStagger staggers the mob (big punish window).
import { EVENTS } from '../../../core/events.js';
import { capsule, circle } from '../../combat/shapes.js';

function lane(plan, mob, atk, target) {
  const p = atk.params;
  const dx = target.x - mob.x, dy = target.y - mob.y;
  const d = Math.hypot(dx, dy) || 1;
  plan.dirX = dx / d;
  plan.dirY = dy / d;
  plan.length = Math.min(p.maxLength, d + p.overshoot);
  const s = plan.shape;
  s.x1 = mob.x; s.y1 = mob.y;
  s.x2 = mob.x + plan.dirX * plan.length; s.y2 = mob.y + plan.dirY * plan.length;
  s.r = mob.radius;
}

/** @type {import('./index.js').AttackPattern} */
export const lunge = {
  kind: 'lunge',

  plan(mob, atk, target) {
    const plan = { shape: capsule(mob.x, mob.y, mob.x, mob.y, mob.radius), dirX: 1, dirY: 0, length: 0, traveled: 0, attack: null };
    lane(plan, mob, atk, target);
    return plan;
  },

  aim(plan, mob, atk, target) {
    lane(plan, mob, atk, target);
  },

  execute(plan, mob, atk, world) {
    plan.traveled = 0;
    plan.attack = world.spawnAttack({
      ownerId: mob.id, team: 'mob', kind: 'lunge', attackId: atk.id, shape: circle(mob.x, mob.y, mob.radius),
      damage: atk.damage, knockback: atk.knockback, duration: plan.length / atk.params.speed + 0.1,
    });
  },

  updateActive(plan, mob, atk, step, world) {
    const d = atk.params.speed * step;
    const wantX = mob.x + plan.dirX * d, wantY = mob.y + plan.dirY * d;
    mob.x = wantX;
    mob.y = wantY;
    world.clampToArena(mob);
    const hitWall = Math.abs(mob.x - wantX) > 0.01 || Math.abs(mob.y - wantY) > 0.01;
    plan.traveled += d;
    const a = plan.attack;
    a.shape.x = mob.x;
    a.shape.y = mob.y;
    if (!hitWall && plan.traveled < plan.length) return false;
    a.activeTo = world.time;
    a.checked = true;
    const stagger = atk.params.wallStagger;
    if (hitWall && stagger) {
      mob.ai.stagger(stagger, world);
      world.bus.emit(EVENTS.MOB_STAGGER, { id: mob.id, duration: stagger, reason: 'wall' });
    }
    return true;
  },
};
