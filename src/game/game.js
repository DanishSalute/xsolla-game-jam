// Game facade (lane A): flow states, the World, score and cheats.
// Tasks 8-10 add the resolver, mobs, rounds and score.
// No Phaser, no DOM in src/game (docs/architecture/README.md §1).
import { EVENTS } from '../core/events.js';
import { World } from './world.js';

/** States in which the fixed-step simulation runs. */
const SIMULATING = new Set(['intro', 'fighting', 'between']);

export class Game {
  /** @param {{ bus: import('../core/events.js').EventBus, clock: import('../core/clock.js').Clock,
   *            input: import('../core/input.js').Input, rng: import('../core/rng.js').Rng }} deps */
  constructor({ bus, clock, input, rng }) {
    this.bus = bus;
    this.clock = clock;
    this.input = input;
    this.rng = rng;
    /** @type {import('../core/types.js').FlowState} */
    this._state = 'boot';
    this._resumeTo = 'fighting';
    this.time = 0;
    this.runIndex = 0;
    this._score = { roundsCleared: 0, perfects: 0, time: 0, best: 0 };
    this._world = new World({ bus, rng });
    /** Debug helpers, reached only through window.__jam.cheat. */
    this.cheats = {
      godMode: false,
      setFocus: (n) => { const f = this._world.player.focus; f.set(Math.max(0, Math.min(f.max, n))); },
    };

    bus.on(EVENTS.UI_START, () => this.startRun());
    bus.on(EVENTS.UI_RESTART, () => this.startRun());
    bus.on(EVENTS.UI_PAUSE_TOGGLE, () => this.togglePause());
    bus.on(EVENTS.SDK_PAUSE, () => this.pause());
  }

  // ---------- read API (lanes B and C) ----------
  /** @returns {import('../core/types.js').FlowState} */
  get state() { return this._state; }
  /** @returns {import('../core/types.js').WorldView} read-only by contract */
  get world() { return this._world; }
  /** @returns {import('../core/types.js').ScoreView} */
  get score() { return this._score; }
  get run() { return { index: this.runIndex, seed: this.rng.seed }; }
  get isSimulating() { return SIMULATING.has(this._state); }

  // ---------- flow ----------
  boot() { this.setState('title'); }

  startRun() {
    if (!['title', 'gameover', 'victory'].includes(this._state)) return;
    this.runIndex++;
    this.time = 0;
    this._world = new World({ bus: this.bus, rng: this.rng });
    this.clock.clearEffects();
    this.bus.emit(EVENTS.RUN_START, { runIndex: this.runIndex, seed: this.rng.seed });
    this.setState('fighting'); // task 10: intro -> fighting -> between -> ... via RoundDirector
  }

  pause() {
    if (!this.isSimulating) return;
    this._resumeTo = this._state;
    this.input.clear();
    this.setState('paused');
  }

  togglePause() {
    if (this._state === 'paused') this.setState(this._resumeTo);
    else this.pause();
  }

  /** @param {import('../core/types.js').FlowState} to */
  setState(to) {
    if (to === this._state) return;
    const from = this._state;
    this._state = to;
    this.bus.emit(EVENTS.GAME_STATE, { from, to });
  }

  /** Runs every rendered frame, even when the sim is frozen or paused. */
  frameMeta(realDt) {
    if (this.input.consume('pause')) this.togglePause();
  }

  // ---------- simulation ----------
  /** One fixed step. @param {number} step seconds */
  update(step) {
    this.time += step;
    this._score.time = this.time;
    this._world.update(step, this.input);
  }
}
