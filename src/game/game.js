// Game facade (lane A): flow, rounds, score, the World and cheats.
// Read API for lanes B and C: state, world, score, run. No Phaser, no DOM in src/game.
import { EVENTS } from '../core/events.js';
import { World } from './world.js';
import { TUNING } from './tuning.js';
import { GameFlow } from './flow.js';
import { RoundDirector } from './rounds.js';
import { Score } from './score.js';
import { circle } from './combat/shapes.js';

const F = TUNING.flow;

export class Game {
  /** @param {{ bus: import('../core/events.js').EventBus, clock: import('../core/clock.js').Clock,
   *            input: import('../core/input.js').Input, rng: import('../core/rng.js').Rng }} deps */
  constructor({ bus, clock, input, rng }) {
    this.bus = bus;
    this.clock = clock;
    this.input = input;
    this.rng = rng;
    this.flow = new GameFlow(bus);
    this.rounds = new RoundDirector(bus);
    this._score = new Score(bus);
    this._world = new World({ bus, rng });
    this.runIndex = 0;
    /** Sim seconds left in the current intro / between phase. */
    this.phaseTimer = 0;
    /** Real seconds until gameover / victory (death or final-kill slow-mo plays meanwhile). */
    this.endTimer = 0;
    this.endWon = false;
    this.cheats = this.makeCheats();

    bus.on(EVENTS.UI_START, () => this.startRun());
    bus.on(EVENTS.UI_RESTART, () => this.startRun());
    bus.on(EVENTS.UI_PAUSE_TOGGLE, () => this.togglePause());
    bus.on(EVENTS.SDK_PAUSE, () => this.pause());
    bus.on(EVENTS.PLAYER_PERFECT_DODGE, () => this._score.addPerfect());
    bus.on(EVENTS.PLAYER_DEAD, () => this.scheduleEnd(false, F.deathDelay));
    bus.on(EVENTS.MOB_DEAD, () => this.onMobDead());
  }

  // ---------- read API (lanes B and C) ----------
  /** @returns {import('../core/types.js').FlowState} */
  get state() { return this.flow.state; }
  /** @returns {import('../core/types.js').WorldView} read-only by contract */
  get world() { return this._world; }
  /** @returns {import('../core/types.js').ScoreView} */
  get score() { return this._score.view; }
  get run() { return { index: this.runIndex, seed: this.rng.seed, round: this.rounds.index, rounds: this.rounds.count }; }
  get isSimulating() { return this.flow.isSimulating; }

  // ---------- flow ----------
  boot() { this.flow.set('title'); }

  /** @param {number} [startIndex] first round (cheat: skipTo) */
  startRun(startIndex = 0) {
    if (!['title', 'gameover', 'victory'].includes(this.flow.state)) return;
    this.runIndex++;
    this._world = new World({ bus: this.bus, rng: this.rng });
    this._score.resetRun();
    this.endTimer = 0;
    this.clock.clearEffects();
    this.rounds.startRun(startIndex);
    this.bus.emit(EVENTS.RUN_START, { runIndex: this.runIndex, seed: this.rng.seed });
    this.beginRound();
  }

  beginRound() {
    this.rounds.begin(this._world);
    this.phaseTimer = TUNING.mob.introTime;
    this.flow.set('intro');
  }

  onMobDead() {
    if (this._world.player.state === 'dead') return;
    this._score.addRound();
    this.rounds.clear();
    this._world.clearRound();
    if (this.rounds.isLast) {
      this.scheduleEnd(true, F.victoryDelay);
    } else {
      this._world.player.heal(F.betweenHeal);
      this._world.player.stamina.fill();
      this.phaseTimer = F.betweenTime;
      this.flow.set('between');
    }
  }

  /** @param {boolean} won @param {number} delay real seconds */
  scheduleEnd(won, delay) {
    if (this.endTimer > 0) return;
    this.endWon = won;
    this.endTimer = delay;
  }

  /** @param {boolean} won */
  endRun(won) {
    const s = this._score;
    const isNewBest = s.finish(won);
    this.flow.set(won ? 'victory' : 'gameover');
    this.bus.emit(EVENTS.RUN_END, {
      won, roundsCleared: s.roundsCleared, perfects: s.perfects, time: s.time, best: s.best, isNewBest, seed: this.rng.seed,
    });
  }

  pause() {
    if (this.flow.pause()) this.input.clear();
  }

  togglePause() {
    if (this.flow.state === 'paused') this.flow.resume();
    else this.pause();
  }

  /** Runs every rendered frame, even when the sim is frozen or paused. @param {number} realDt */
  frameMeta(realDt) {
    if (this.input.consume('pause')) this.togglePause();
    // Keyboard restart after a run ends (lane C's screens also emit ui:restart on click).
    const s = this.flow.state;
    if ((s === 'gameover' || s === 'victory') && this.input.consume('confirm')) this.startRun();
    if (this.endTimer > 0 && s !== 'paused') {
      this.endTimer -= realDt;
      if (this.endTimer <= 0) { this.endTimer = 0; this.endRun(this.endWon); }
    }
  }

  // ---------- simulation ----------
  /** One fixed step. @param {number} step seconds */
  update(step) {
    this._score.update(step);
    this._world.update(step, this.input);
    if (this.phaseTimer > 0) {
      this.phaseTimer -= step;
      if (this.phaseTimer <= 0) {
        if (this.flow.state === 'intro') this.flow.set('fighting');
        else if (this.flow.state === 'between') { this.rounds.next(); this.beginRound(); }
      }
    }
  }

  // ---------- cheats (window.__jam.cheat only) ----------
  makeCheats() {
    return {
      godMode: (on = true) => { this._world.godMode = on; return on; },
      setFocus: (n) => { const f = this._world.player.focus; f.set(Math.max(0, Math.min(f.max, n))); },
      /** Mob slam on the player's spot after `delay` s: practise Perfect Dodges without a mob. */
      testSlam: (delay = 0.5, radius = 40, damage = 18) => {
        const p = this._world.player;
        return this._world.spawnAttack({ ownerId: 0, team: 'mob', kind: 'slam', shape: circle(p.x, p.y, radius),
          damage, knockback: 200, duration: 1 / 120, delay });
      },
      /** Kill the current mob through the resolver (returns false while it can't be hit). */
      killMob: () => {
        const m = this._world.mob;
        if (!m || !m.canBeHit) return false;
        this._world.spawnAttack({ ownerId: this._world.player.id, team: 'player', kind: 'skill', shape: circle(m.x, m.y, m.radius),
          damage: 99999, knockback: 0, duration: 1 / 120 });
        return true;
      },
      /** Start a fresh run at round `index` (0 slime, 1 zombie, 2 witch). */
      skipTo: (index) => {
        this.flow.state = 'title'; // cheat only: bypass transition checks
        this.startRun(index);
      },
    };
  }
}
