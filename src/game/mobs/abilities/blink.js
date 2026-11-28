// Witch Blink: when the player gets close, shimmer for a moment, then reappear far away.
// Movement only, never damages. Numbers in MobDef.blink (docs/architecture/06-mobs.md).
import { EVENTS } from '../../../core/events.js';

const TRIES = 16;

export const blink = {
  /** @param {import('../mob.js').Mob} mob */
  canStart(mob, world) {
    const b = mob.def.blink;
    if (!b || (mob.cooldowns.get('blink') ?? 0) > 0) return false;
    const p = world.player;
    return Math.hypot(p.x - mob.x, p.y - mob.y) <= b.triggerDistance;
  },

  /** Pick a spot at least minDistance from the player (farthest of a few random tries). */
  start(mob, world, rng) {
    const b = mob.def.blink;
    const p = world.player;
    const a = world.bounds;
    const pad = mob.radius + 4;
    let bestX = mob.x, bestY = mob.y, bestD = -1;
    for (let i = 0; i < TRIES; i++) {
      const x = rng.range(a.x + pad, a.x + a.w - pad);
      const y = rng.range(a.y + pad, a.y + a.h - pad);
      if (!world.inArena(x, y, pad)) continue; // not in a rounded corner
      const d = Math.hypot(x - p.x, y - p.y);
      if (d > bestD) { bestX = x; bestY = y; bestD = d; }
      if (d >= b.minDistance && i >= 3) break;
    }
    mob.blinkTo = { x: bestX, y: bestY };
    mob.cooldowns.set('blink', b.cooldown);
    mob.setState('blink');
    world.bus.emit(EVENTS.MOB_BLINK_START, { id: mob.id, fromX: mob.x, fromY: mob.y, toX: bestX, toY: bestY, duration: b.shimmer });
  },

  /** @returns {boolean} done */
  update(mob, step, world) {
    if (mob.stateTime < mob.def.blink.shimmer) return false;
    mob.x = mob.blinkTo.x;
    mob.y = mob.blinkTo.y;
    world.bus.emit(EVENTS.MOB_BLINK_END, { id: mob.id, x: mob.x, y: mob.y });
    return true;
  },
};
