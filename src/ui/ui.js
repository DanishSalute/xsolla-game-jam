// Ui facade (lane C): DOM HUD, screens, round banner and audio.
// Talks to gameplay only through ui:* events (docs/architecture/02-events.md).
// The #ui layer is kept exactly over the (letterboxed) canvas; CSS var --u = 1 game pixel in CSS px.
import { EVENTS } from '../core/events.js';
import { WORLD } from '../core/config.js';
import { Hud } from './hud.js';
import { Screens } from './screens.js';
import { AudioPlayer } from './audio.js';
import { Story } from './story.js';
import { VillageHub } from './village-hub.js';
import { UI_TUNING } from './tuning.js';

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
    this.screens = new Screens(this.root, this.bus, () => this.requestStart());
    this.audio = new AudioPlayer(this.bus);
    this.story = new Story(this.root, () => this.audio, this.input);
    this.villageHub = new VillageHub(this.root, () => this.audio, this.input);
    await this.villageHub.load();
    // After CHAMPION: let the victory screen sit for a moment, then play the "home sweet home" epilogue over it.
    this.epilogueIn = 0;
    this.bus.on(EVENTS.RUN_END, (e) => { this.epilogueIn = e.won && this.story.enabled() ? UI_TUNING.story.epilogueDelay : 0; });
    this.bus.on(EVENTS.RUN_START, () => { this.epilogueIn = 0; this.turningIn = 0; this.zombieIn = 0; });
    // Act 5: right after the Zombie falls, pause the game for the old woman's scene, then resume the between-rounds timer.
    this.turningIn = 0;
    // The zombie encounter: when the Zombie enters, pause for a short scene played over the live arena.
    this.zombieIn = 0;
    this.bus.on(EVENTS.ROUND_INTRO, (e) => { this.zombieIn = e.mobId === 'zombie' && this.story.enabled() ? UI_TUNING.story.zombieDelay : 0; });
    this.bus.on(EVENTS.ROUND_CLEAR, (e) => { this.turningIn = e.index === 1 && this.story.enabled() ? UI_TUNING.story.turningDelay : 0; });
    this.bus.on(EVENTS.PLAYER_HURT, () => this.hud.hurt());
    this.screens.show(this.game.state);
  }

  /** Title "start": the first time, play bedroom story -> village arrival hub -> start run when coliseum entered. */
  requestStart() {
    if (this.villageHub?.active) return;
    if (this.story.active) { this.story.advance(); return; }
    if (this.story.shouldPlayIntro()) {
      this.story.play('intro', () => {
        this.villageHub.start(() => this.bus.emit(EVENTS.UI_START, {}));
      });
      return;
    }
    this.bus.emit(EVENTS.UI_START, {});
  }

  /** @param {number} realDt */
  update(realDt) {
    this.fitToCanvas();
    if (this.villageHub?.active) {
      this.villageHub.update(realDt);
      return;
    }
    if (this.game.state === 'title' && this.input.consume('confirm')) this.requestStart();
    if (this.epilogueIn > 0 && (this.epilogueIn -= realDt) <= 0 && this.game.state === 'victory') this.story.play('epilogue');
    if (this.zombieIn > 0 && (this.zombieIn -= realDt) <= 0 && (this.game.state === 'intro' || this.game.state === 'fighting')) {
      this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {});
      this.story.play('zombie', () => { if (this.game.state === 'paused') this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); });
    }
    if (this.turningIn > 0 && (this.turningIn -= realDt) <= 0 && this.game.state === 'between') {
      this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {});
      this.story.play('turning', () => { if (this.game.state === 'paused') this.bus.emit(EVENTS.UI_PAUSE_TOGGLE, {}); });
    }
    this.story.update(realDt);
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
