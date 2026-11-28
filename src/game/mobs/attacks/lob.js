// lob: a potion arcs onto a circle on the player (tracks until locked). The impact hits once,
// then a puddle hazard stays and burns. Only the impact can be perfect-dodged.
import { circle } from '../../combat/shapes.js';

/** @type {import('./index.js').AttackPattern} */
export const lob = {
  kind: 'lob',

  plan(mob, atk, target) {
    return { shape: circle(target.x, target.y, atk.params.radius) };
  },

  aim(plan, mob, atk, target) {
    plan.shape.x = target.x;
    plan.shape.y = target.y;
  },

  execute(plan, mob, atk, world) {
    const s = plan.shape;
    const p = atk.params;
    world.spawnAttack({
      ownerId: mob.id, team: 'mob', kind: 'lob', attackId: atk.id, shape: { ...s },
      damage: atk.damage, knockback: atk.knockback, duration: 1 / 120, fromX: s.x, fromY: s.y,
    });
    world.hazardSystem.spawn({
      id: world.nextId(), ownerId: mob.id, x: s.x, y: s.y, radius: p.puddleRadius,
      duration: p.puddleTime, tick: p.puddleTick, damage: p.puddleDamage, sprite: 'hazard.puddle',
    }, world.time);
  },

  updateActive() {
    return true;
  },
};
