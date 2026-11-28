// Round order: Slime -> Zombie -> Witch (docs/architecture/06-mobs.md). One mob per round.
// Endless mode (stretch #1) would loop the order with level + 1.
import { EVENTS } from '../core/events.js';
import { ROUND_ORDER, getMobDef } from './mobs/defs.js';

export class RoundDirector {
  /** @param {import('../core/events.js').EventBus} bus @param {readonly string[]} [order] */
  constructor(bus, order = ROUND_ORDER) {
    this.bus = bus;
    this.order = order;
    this.index = 0;
    this.level = 0;
  }

  get count() { return this.order.length; }
  get isLast() { return this.index >= this.order.length - 1; }
  get mobId() { return this.order[this.index]; }

  /** @param {number} [startIndex] */
  startRun(startIndex = 0) {
    this.index = Math.max(0, Math.min(this.order.length - 1, startIndex));
    this.level = 0;
  }

  /** Spawn this round's mob and announce it. @param {import('./world.js').World} world */
  begin(world) {
    const def = getMobDef(this.mobId);
    world.spawnMob(this.mobId, this.level);
    this.bus.emit(EVENTS.ROUND_INTRO, { index: this.index, mobId: this.mobId, name: def.name, title: def.title, level: this.level });
  }

  /** Announce the cleared round. */
  clear() {
    this.bus.emit(EVENTS.ROUND_CLEAR, { index: this.index, mobId: this.mobId });
  }

  next() {
    this.index++;
  }
}
