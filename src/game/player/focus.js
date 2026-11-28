// Focus meter: +1 per Perfect Dodge, Skill spends it. Emits player:focus on every change.
import { EVENTS } from '../../core/events.js';

export class FocusMeter {
  /** @param {number} max @param {import('../../core/events.js').EventBus} bus */
  constructor(max, bus) {
    this.max = max;
    this.value = 0;
    this.bus = bus;
  }

  get isFull() {
    return this.value >= this.max;
  }

  /** @param {number} n */
  add(n) {
    const next = Math.min(this.max, this.value + n);
    if (next !== this.value) this.set(next);
  }

  /** @param {number} n @returns {boolean} false if there is not enough */
  spend(n) {
    if (this.value < n) return false;
    this.set(this.value - n);
    return true;
  }

  reset() {
    if (this.value !== 0) this.set(0);
  }

  /** @param {number} v */
  set(v) {
    this.value = v;
    this.bus.emit(EVENTS.PLAYER_FOCUS, { value: v, max: this.max, full: v >= this.max });
  }
}
