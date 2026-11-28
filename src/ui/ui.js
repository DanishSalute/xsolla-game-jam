// Ui facade (lane C): DOM HUD, screens, round banner and audio.
// Talks to gameplay only through ui:* events (docs/architecture/02-events.md).
// The #ui layer is kept exactly over the (letterboxed) canvas; CSS var --u = 1 game pixel in CSS px.
import { EVENTS } from '../core/events.js';
import { WORLD } from '../core/config.js';
import { Hud } from './hud.js';
import { Screens } from './screens.js';
import { AudioPlayer } from './audio.js';

export class Ui {
  /** @param {{ root: HTMLElement, game: import('../game/game.js').Game,
   *            bus: import('../core/events.js').EventBus, input: import('../core/input.js').Input }} deps */
  constructor({ root, game, bus, input }) {
    this.root = root;
    this.game = game;
    this.bus = bus;
    this.input = input;
    this.muted = false;
    this.lastRect = '';
  }

  async load() {
    this.hud = new Hud(this.root);
    this.screens = new Screens(this.root, this.bus);
    this.audio = new AudioPlayer(this.bus);
    this.bus.on(EVENTS.PLAYER_HURT, () => this.hud.hurt());
    this.screens.show(this.game.state);
  }

  /** @param {number} realDt */
  update(realDt) {
    this.fitToCanvas();
    if (this.game.state === 'title' && this.input.consume('confirm')) this.bus.emit(EVENTS.UI_START, {});
    if (this.input.consume('mute')) {
      this.muted = !this.muted;
      this.bus.emit(EVENTS.UI_MUTE, { muted: this.muted });
    }
    this.hud.update(this.game);
  }

  /** Match #ui to the canvas rectangle (Phaser FIT letterboxes it). */
  fitToCanvas() {
    const c = document.querySelector('#game canvas');
    if (!c) return;
    const r = c.getBoundingClientRect();
    const key = `${r.left}|${r.top}|${r.width}|${r.height}`;
    if (key === this.lastRect) return;
    this.lastRect = key;
    const s = this.root.style;
    s.left = `${r.left}px`;
    s.top = `${r.top}px`;
    s.width = `${r.width}px`;
    s.height = `${r.height}px`;
    s.right = 'auto';
    s.bottom = 'auto';
    s.setProperty('--u', `${r.width / WORLD.W}px`);
  }
}
