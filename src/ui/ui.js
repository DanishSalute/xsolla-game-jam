// Ui facade (lane C): DOM HUD, screens, audio. Skeleton version: title + pause screens only.
// Tasks 15-17 add the HUD, the full screens and the audio player behind the same methods.
// Talks to gameplay only through ui:* events (docs/architecture/02-events.md).
import { EVENTS } from '../core/events.js';
import { UI_TUNING } from './tuning.js';

export class Ui {
  /** @param {{ root: HTMLElement, game: import('../game/game.js').Game,
   *            bus: import('../core/events.js').EventBus, input: import('../core/input.js').Input }} deps */
  constructor({ root, game, bus, input }) {
    this.root = root;
    this.game = game;
    this.bus = bus;
    this.input = input;
    this.screens = {};
  }

  async load() {
    this.screens.title = this.makeScreen('title', `
      <h1>${UI_TUNING.title}</h1>
      <p class="tagline">${UI_TUNING.tagline}</p>
      <p class="hint">${UI_TUNING.startHint}</p>`, () => this.bus.emit(EVENTS.UI_START, {}));
    this.screens.paused = this.makeScreen('paused', `
      <h2>PAUSED</h2>
      <p class="hint">${UI_TUNING.pauseHint}</p>`, () => this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}));
    this.bus.on(EVENTS.GAME_STATE, ({ to }) => this.show(to));
    this.show(this.game.state);
  }

  /** @param {string} name @param {string} html @param {() => void} onActivate */
  makeScreen(name, html, onActivate) {
    const el = document.createElement('div');
    el.className = `screen screen-${name}`;
    el.innerHTML = html;
    el.hidden = true;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); onActivate(); });
    this.root.appendChild(el);
    return el;
  }

  /** @param {string} state FlowState */
  show(state) {
    for (const [name, el] of Object.entries(this.screens)) el.hidden = name !== state;
  }

  /** @param {number} realDt */
  update(realDt) {
    if (this.game.state === 'title' && this.input.consume('confirm')) this.bus.emit(EVENTS.UI_START, {});
  }
}
