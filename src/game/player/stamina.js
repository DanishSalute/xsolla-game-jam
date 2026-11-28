// Dodge stamina: a few charges that refill over time. A dodge spends one; a Perfect Dodge refunds one,
// so skilled play never runs dry and button-mashing does. Emits player:stamina when the charge count changes.
import { EVENTS } from '../../core/events.js';

export class Stamina {
  /** @param {number} max charges @param {number} regen seconds per charge @param {import('../../core/events.js').EventBus} bus */
  constructor(max, regen, bus) {
    this.max = max;
    this.regen = regen;
    this.charges = max;
    /** 0..1 progress toward the next charge (read API, for the HUD ring). */
    this.progress = 0;
    this.bus = bus;
  }

  get hasCharge() {
    return this.charges >= 1;
  }

  /** @returns {boolean} false if empty */
  spend() {
    if (this.charges < 1) return false;
    this.charges -= 1;
    this.emit();
    return true;
  }

  /** Give a charge back (Perfect Dodge). */
  refund() {
    if (this.charges >= this.max) return;
    this.charges += 1;
    if (this.charges >= this.max) this.progress = 0;
    this.emit();
  }

  fill() {
    if (this.charges === this.max) return;
    this.charges = this.max;
    this.progress = 0;
    this.emit();
  }

  /** @param {number} step seconds */
  update(step) {
    if (this.charges >= this.max) return;
    this.progress += step / this.regen;
    if (this.progress >= 1) {
      this.progress = 0;
      this.charges += 1;
      this.emit();
    }
  }

  emit() {
    this.bus.emit(EVENTS.PLAYER_STAMINA, { charges: this.charges, max: this.max, progress: this.progress });
  }
}
