// Lingering damage zones (the witch's puddles). `live` is world.hazards (HazardView[]).
// Damage is applied by the resolver (resolveHazards), never here.
import { EVENTS } from '../../core/events.js';

export class Hazards {
  /** @param {import('../../core/events.js').EventBus} bus */
  constructor(bus) {
    this.bus = bus;
    this.live = [];
  }

  /**
   * @param {{ id: number, ownerId: number, x: number, y: number, radius: number, duration: number,
   *           tick: number, damage: number, sprite: string }} o
   * @param {number} now simulation time
   */
  spawn(o, now) {
    const h = { ...o, t: 0, nextTickAt: now + o.tick }; // first tick after one interval: a Perfect Dodge out of the impact can end on the puddle edge
    this.live.push(h);
    this.bus.emit(EVENTS.HAZARD_SPAWN, { id: h.id, x: h.x, y: h.y, radius: h.radius, duration: h.duration });
    return h;
  }

  /** Age hazards and drop expired ones. @param {number} step */
  update(step) {
    let w = 0;
    for (const h of this.live) {
      h.t += step;
      if (h.t < h.duration) this.live[w++] = h;
      else this.bus.emit(EVENTS.HAZARD_END, { id: h.id });
    }
    this.live.length = w;
  }

  clear() {
    for (const h of this.live) this.bus.emit(EVENTS.HAZARD_END, { id: h.id });
    this.live.length = 0;
  }
}
