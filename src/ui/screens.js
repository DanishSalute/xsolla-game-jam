// Screens (lane C): title, pause, round banner, FALLEN (gameover), CHAMPION (victory).
// They follow game:state and emit ui:* intents on click; Enter/Space also works (game.js).
import { EVENTS } from '../core/events.js';
import { UI_TUNING } from './tuning.js';
import { startTitleArt } from './title-art.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export class Screens {
  /** @param {HTMLElement} root @param {import('../core/events.js').EventBus} bus
   *  @param {() => void} [onStart] title click; default emits ui:start (Ui passes the story-aware one) */
  constructor(root, bus, onStart = () => bus.emit(EVENTS.UI_START, {})) {
    this.root = root;
    this.bus = bus;
    this.screens = {};
    const T = UI_TUNING;
    this.screens.title = this.make('title', `<canvas class="title-canvas"></canvas>`,
      () => { this.screens.title.classList.add('fade-out'); onStart(); }); // black behind the story/village, so the title never flashes back
    startTitleArt(this.screens.title.querySelector('canvas'));
    this.screens.paused = this.make('paused', `<h2>PAUSED</h2><p class="hint">${T.pauseHint}</p>`,
      () => bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}));
    this.screens.gameover = this.make('gameover', `
      <h1 class="red">YOU DIED ONCE</h1>
      <p class="tagline">Back to round 1, gladiator.</p>
      <p class="stats" data-stats></p>
      <p class="hint">${T.retryHint}</p>`, () => bus.emit(EVENTS.UI_RESTART, {}));
    this.screens.victory = this.make('victory', `
      <h1 class="gold">CHAMPION</h1>
      <p class="tagline">The arena is yours. For now.</p>
      <p class="stats" data-stats></p>
      <p class="hint">${T.retryHint}</p>`, () => bus.emit(EVENTS.UI_RESTART, {}));

    this.banner = document.createElement('div');
    this.banner.className = 'banner';
    root.appendChild(this.banner);

    bus.on(EVENTS.GAME_STATE, ({ to }) => this.show(to));
    bus.on(EVENTS.ROUND_INTRO, (e) => this.flashBanner(`ROUND ${e.index + 1}`, `${e.name.toUpperCase()} — ${e.title ?? ''}`));
    bus.on(EVENTS.ROUND_CLEAR, () => this.flashBanner('ROUND CLEAR', '+20 HP'));
    bus.on(EVENTS.RUN_END, (e) => this.fillStats(e));
  }

  make(name, html, onActivate) {
    const el = document.createElement('div');
    el.className = `screen screen-${name}`;
    el.innerHTML = html;
    el.hidden = true;
    el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); onActivate(); });
    this.root.appendChild(el);
    return el;
  }

  /** @param {string} state FlowState */
  show(state) {
    for (const [name, el] of Object.entries(this.screens)) el.hidden = name !== state;
  }

  flashBanner(big, small) {
    this.banner.innerHTML = `<div class="banner-big">${big}</div><div class="banner-small">${small}</div>`;
    this.banner.classList.remove('show');
    void this.banner.offsetWidth;
    this.banner.classList.add('show');
  }

  fillStats(e) {
    const el = this.screens[e.won ? 'victory' : 'gameover'].querySelector('[data-stats]');
    el.innerHTML = e.won
      ? `Time <b>${fmt(e.time)}</b> · Perfect dodges <b>${e.perfects}</b><br>${e.isNewBest ? '<b class="gold">NEW BEST!</b>' : `Best ${fmt(e.best)}`}`
      : `Rounds cleared <b>${e.roundsCleared}/3</b> · Perfect dodges <b>${e.perfects}</b> · ${fmt(e.time)}`;
  }
}
