// Fx facade (lane B). Owns Phaser: the game instance, the world scene and the views.
// Public API is fixed (docs/architecture/01-modules.md): load, start, update, render.
//
// Phaser drives the frame loop: the world scene's update() calls the frame function from main.js.
// Phaser's keyboard is OFF: core/input.js owns keys (Phaser 4 skips events already preventDefault-ed).
// Phaser audio is OFF: lane C plays sound with its own WebAudio player (src/ui/audio.js).
import Phaser from 'phaser';
import { WORLD, PALETTE } from '../core/config.js';
import { WorldScene } from './world-scene.js';
import { ViewSystem } from './views/view-system.js';
import { Particles } from './particles.js';
import { FloatText } from './float-text.js';
import { CameraFx } from './camera-fx.js';
import { installJuice } from './juice.js';

export class Fx {
  /** @param {{ parent: HTMLElement, game: import('../game/game.js').Game,
   *            bus: import('../core/events.js').EventBus, clock: import('../core/clock.js').Clock }} deps */
  constructor({ parent, game, bus, clock }) {
    this.parent = parent;
    this.game = game;
    this.bus = bus;
    this.clock = clock;
    /** @type {Phaser.Game|null} */
    this.phaser = null;
    /** @type {WorldScene|null} */
    this.scene = null;
    /** @type {ViewSystem|null} */
    this.views = null;
    /** Asset manifest (assets/manifest.json, lane C). Null until it exists: views use placeholders. */
    this.manifest = null;
    /** @type {((realDt: number) => void)|null} */
    this.frameFn = null;
  }

  /** Loads the optional manifest, creates the Phaser game and resolves once the world scene exists. */
  async load() {
    this.manifest = await this._fetchManifest();
    await new Promise((resolve) => {
      this._resolveLoad = resolve;
      this.phaser = new Phaser.Game({
        type: Phaser.AUTO,
        parent: this.parent,
        width: WORLD.W,
        height: WORLD.H,
        pixelArt: true,
        backgroundColor: PALETTE.night,
        banner: false,
        input: { keyboard: false, gamepad: false },
        audio: { noAudio: true },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: [new WorldScene(this)],
      });
    });
  }

  /** @returns {Promise<object|null>} null when the file is missing or invalid (fail soft) */
  async _fetchManifest() {
    try {
      const res = await fetch('assets/manifest.json');
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  }

  /** @param {(realDt: number) => void} frameFn called once per rendered frame */
  start(frameFn) {
    this.frameFn = frameFn;
  }

  /** @param {WorldScene} scene */
  onSceneCreate(scene) {
    this.scene = scene;
    this.views = new ViewSystem(scene, this.game);
    this.particles = new Particles(scene);
    this.text = new FloatText(scene);
    this.cam = new CameraFx(scene);
    installJuice({
      bus: this.bus, clock: this.clock, game: this.game,
      particles: this.particles, text: this.text, cam: this.cam, views: () => this.views,
    });
    this._resolveLoad?.();
  }

  /** @param {number} realDt */
  onSceneUpdate(realDt) {
    this.frameFn?.(realDt);
  }

  /** Sync views to the world. Read-only access to game state. */
  update(realDt, _simDt) {
    this.views?.update(realDt);
  }

  /** Phaser renders after scene.update on its own; kept for the documented API. */
  render() {}
}
