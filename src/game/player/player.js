// The player: an Actor with Focus, dodge data and a state machine (player-states.js).
// Read API fields: see PlayerView in src/core/types.js.
import { EVENTS } from '../../core/events.js';
import { Actor } from '../actor/actor.js';
import { FocusMeter } from './focus.js';
import { Stamina } from './stamina.js';
import { PLAYER_STATES } from './player-states.js';
import { TUNING } from '../tuning.js';

export class Player extends Actor {
  /** @param {{ id: number, x: number, y: number, bus: import('../../core/events.js').EventBus }} opts */
  constructor({ id, x, y, bus }) {
    super({ id, kind: 'player', x, y, radius: TUNING.player.radius, hp: TUNING.player.hp, drag: TUNING.player.knockbackDrag });
    this.bus = bus;
    this.focus = new FocusMeter(TUNING.perfect.focusMax, bus);
    this.stamina = new Stamina(TUNING.stamina.charges, TUNING.stamina.regen, bus);
    /** Dodge data. `active`, `dirX`, `dirY` are read API; the rest is for the resolver (task 8). */
    this.dodge = { active: false, dirX: 1, dirY: 0, startedAt: -99, fromX: x, fromY: y, perfectAwarded: false, cooldown: 0 };
    this.strikeCooldown = 0;
    this.strikeAngle = 0;
    this.comboStep = 0;
    this.lastStrikeTime = -99;
    this.lastStrikeConnected = false;
  }

  /** Change state through exit/enter hooks. @param {string} name */
  go(name, world, input) {
    if (this.state === name) return;
    PLAYER_STATES[this.state]?.exit(this, world);
    this.setState(name);
    PLAYER_STATES[name].enter(this, world, input);
  }

  /** @param {number} step @param {import('../../core/input.js').Input} input @param {import('../world.js').World} world */
  update(step, input, world) {
    super.update(step);
    if (this.dodge.cooldown > 0) this.dodge.cooldown -= step;
    this.stamina.update(step);
    if (this.strikeCooldown > 0) this.strikeCooldown -= step;
    PLAYER_STATES[this.state].update(this, step, input, world);
    world.clampToArena(this);
  }

  /** @param {number} amount */
  heal(amount) {
    const applied = this.health.heal(amount);
    if (applied > 0) this.bus.emit(EVENTS.PLAYER_HEAL, { amount: applied, hp: this.health.current, maxHp: this.health.max });
    return applied;
  }
}
