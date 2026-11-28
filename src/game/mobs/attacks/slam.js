// slam: a circle on the player (tracks until locked) that hits once when the tell ends.
// With params.jump the mob itself arcs to the circle during the end of the tell and lands as the hit.
// Pattern interface: docs/architecture/01-modules.md (mobs/attacks).
import { EVENTS } from '../../../core/events.js';
import { circle } from '../../combat/shapes.js';
import { lerp } from '../../../core/math.js';

/** @type {import('./index.js').AttackPattern} */
export const slam = {
  kind: 'slam',

  plan(mob, atk, target) {
    return { shape: circle(target.x, target.y, atk.params.radius), jumping: false, startX: mob.x, startY: mob.y };
  },

  aim(plan, mob, atk, target) {
    plan.shape.x = target.x;
    plan.shape.y = target.y;
  },

  lockTime(mob, atk, tell) {
    const jump = atk.params.jump;
    const lock = mob.def.lockAt * tell;
    return jump ? Math.min(lock, tell - jump.time) : lock;
  },

  updateTelegraph(plan, mob, atk, t, tell) {
    const jump = atk.params.jump;
    if (!jump || t < tell - jump.time) return;
    if (!plan.jumping) {
      plan.jumping = true;
      plan.startX = mob.x;
      plan.startY = mob.y;
    }
    const k = Math.min(1, (t - (tell - jump.time)) / jump.time);
    mob.x = lerp(plan.startX, plan.shape.x, k);
    mob.y = lerp(plan.startY, plan.shape.y, k);
    mob.z = mob.def.hover + 4 * jump.peak * k * (1 - k);
  },

  execute(plan, mob, atk, world) {
    const s = plan.shape;
    if (atk.params.jump) {
      mob.x = s.x;
      mob.y = s.y;
      mob.z = mob.def.hover;
      world.bus.emit(EVENTS.MOB_LAND, { id: mob.id, x: mob.x, y: mob.y });
    }
    world.spawnAttack({
      ownerId: mob.id, team: 'mob', kind: 'slam', attackId: atk.id, shape: { ...s },
      damage: atk.damage, knockback: atk.knockback, duration: 1 / 120, fromX: s.x, fromY: s.y,
    });
  },

  updateActive() {
    return true;
  },
};
