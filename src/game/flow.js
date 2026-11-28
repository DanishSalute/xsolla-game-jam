// Game flow states with validated transitions (docs/architecture/README.md §4).
// Every change emits game:state {from, to} so lane C can show screens without knowing why.
import { EVENTS } from '../core/events.js';

/** States in which the fixed-step simulation runs. */
export const SIMULATING = new Set(['intro', 'fighting', 'between']);

const ALLOWED = Object.freeze({
  boot: ['title'],
  title: ['intro'],
  intro: ['fighting', 'paused', 'gameover'],
  fighting: ['between', 'paused', 'gameover', 'victory'],
  between: ['intro', 'paused', 'gameover', 'victory'],
  paused: ['intro', 'fighting', 'between'],
  gameover: ['intro'],
  victory: ['intro'],
});

export class GameFlow {
  /** @param {import('../core/events.js').EventBus} bus */
  constructor(bus) {
    this.bus = bus;
    /** @type {import('../core/types.js').FlowState} */
    this.state = 'boot';
    this.resumeTo = 'fighting';
  }

  get isSimulating() {
    return SIMULATING.has(this.state);
  }

  /** @param {import('../core/types.js').FlowState} to @returns {boolean} changed */
  set(to) {
    if (to === this.state) return false;
    if (!ALLOWED[this.state]?.includes(to)) {
      console.warn(`[flow] ignored ${this.state} -> ${to}`);
      return false;
    }
    const from = this.state;
    this.state = to;
    this.bus.emit(EVENTS.GAME_STATE, { from, to });
    return true;
  }

  pause() {
    if (!this.isSimulating) return false;
    this.resumeTo = this.state;
    return this.set('paused');
  }

  resume() {
    return this.state === 'paused' ? this.set(this.resumeTo) : false;
  }

  toggle() {
    return this.state === 'paused' ? this.resume() : this.pause();
  }
}
