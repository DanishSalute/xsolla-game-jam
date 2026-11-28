// swipe: a circle `reach` px in front of the mob; the direction tracks the player until lockAt.
import { circle } from '../../combat/shapes.js';

function place(plan, mob, atk, target) {
  const dx = target.x - mob.x, dy = target.y - mob.y;
  const d = Math.hypot(dx, dy) || 1;
  plan.shape.x = mob.x + (dx / d) * atk.params.reach;
  plan.shape.y = mob.y + (dy / d) * atk.params.reach;
}

/** @type {import('./index.js').AttackPattern} */
export const swipe = {
  kind: 'swipe',

  plan(mob, atk, target) {
    const plan = { shape: circle(mob.x, mob.y, atk.params.radius) };
    place(plan, mob, atk, target);
    return plan;
  },

  aim(plan, mob, atk, target) {
    place(plan, mob, atk, target);
  },

  execute(plan, mob, atk, world) {
    world.spawnAttack({
      ownerId: mob.id, team: 'mob', kind: 'swipe', attackId: atk.id, shape: { ...plan.shape },
      damage: atk.damage, knockback: atk.knockback, duration: 1 / 120, fromX: mob.x, fromY: mob.y,
    });
  },

  updateActive() {
    return true;
  },
};
