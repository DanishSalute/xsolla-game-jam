// Game facade (lane A). Skeleton version: flow states + a placeholder player you can move.
// Tasks 7-10 replace the placeholder with Player, Mob, resolver, rounds and score.
// No Phaser, no DOM in src/game (docs/architecture/README.md §1).
import { EVENTS } from '../core/events.js';
import { WORLD } from '../core/config.js';
import { clamp } from '../core/math.js';
import { TUNING } from './tuning.js';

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
    this._world = this.createWorld();
    this.cheats = { godMode: false };

    bus.on(EVENTS.UI_START, () => this.startRun());
    bus.on(EVENTS.UI_RESTART, () => this.startRun());
    bus.on(EVENTS.UI_PAUSE_TOGGLE, () => this.togglePause());
    bus.on(EVENTS.SDK_PAUSE, () => this.pause());
  }

  // ---------- read API (lanes B and C) ----------
  /** @returns {import('../core/types.js').FlowState} */
  get state() { return this._state; }
  /** @returns {import('../core/types.js').WorldView} */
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
    this._world = this.createWorld();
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
    const p = this._world.player;
    const m = this.input.move;
    const b = this._world.bounds;
    p.x = clamp(p.x + m.x * TUNING.player.speed * step, b.x + p.radius, b.x + b.w - p.radius);
    p.y = clamp(p.y + m.y * TUNING.player.speed * step, b.y + p.radius, b.y + b.h - p.radius);
    const moving = m.x !== 0 || m.y !== 0;
    if (moving) { p.facingX = m.x; p.facingY = m.y; }
    const next = moving ? 'move' : 'idle';
    if (p.state !== next) { p.state = next; p.stateTime = 0; } else p.stateTime += step;
  }

  /** Placeholder world in the shape of WorldView. */
  createWorld() {
    const a = WORLD.ARENA;
    return {
      bounds: a,
      player: {
        id: 1, kind: 'player', x: a.x + a.w * 0.3, y: a.y + a.h * 0.5, z: 0, radius: TUNING.player.radius,
        facingX: 1, facingY: 0, state: 'idle', stateTime: 0, invulnTime: 0,
        health: { current: TUNING.player.hp, max: TUNING.player.hp, ratio: 1 },
        focus: { value: 0, max: TUNING.perfect.focusMax, isFull: false },
        dodge: { active: false, dirX: 1, dirY: 0 },
      },
      mob: null,
      projectiles: [],
      telegraphs: [],
      hazards: [],
    };
  }
}
