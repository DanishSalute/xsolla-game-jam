// Run score. Ranking: rounds cleared, then fastest winning time, then Perfect Dodges.
// `view` is the read API (ScoreView). Emits score:changed only when counts change, never per frame.
import { EVENTS } from '../core/events.js';

export class Score {
  /** @param {import('../core/events.js').EventBus} bus */
  constructor(bus) {
    this.bus = bus;
    this.roundsCleared = 0;
    this.perfects = 0;
    /** Simulation seconds this run. */
    this.time = 0;
    /** Fastest winning time (0 = none yet). Lane C may load/save it. */
    this.best = 0;
    this.view = { roundsCleared: 0, perfects: 0, time: 0, best: 0 };
  }

  resetRun() {
    this.roundsCleared = 0;
    this.perfects = 0;
    this.time = 0;
    this.sync();
  }

  /** @param {number} step */
  update(step) {
    this.time += step;
    this.view.time = this.time;
  }

  addPerfect() { this.perfects++; this.changed(); }
  addRound() { this.roundsCleared++; this.changed(); }

  /** @param {boolean} won @returns {boolean} isNewBest */
  finish(won) {
    const isNewBest = won && (this.best === 0 || this.time < this.best);
    if (isNewBest) this.best = this.time;
    this.sync();
    return isNewBest;
  }

  changed() {
    this.sync();
    this.bus.emit(EVENTS.SCORE_CHANGED, { roundsCleared: this.roundsCleared, perfects: this.perfects });
  }

  sync() {
    const v = this.view;
    v.roundsCleared = this.roundsCleared;
    v.perfects = this.perfects;
    v.time = this.time;
    v.best = this.best;
  }
}
