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
import { Post } from './post.js';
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
    /** Effect toolkit (task 13); task 14's juice.js maps events onto it. @type {{ particles: Particles, floatText: FloatText, cameraFx: CameraFx }|null} */
    this.toolkit = null;
    /** Screen-wide filters (task 20): vignette, desaturate, chroma kick. No-ops without WebGL filters. @type {Post|null} */
    this.post = null;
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
    this.toolkit = { particles: new Particles(scene), floatText: new FloatText(scene), cameraFx: new CameraFx(scene) };
    this.post = new Post(scene);
    installJuice({ scene, bus: this.bus, clock: this.clock, game: this.game, toolkit: this.toolkit, views: () => this.views, post: this.post });
    this._resolveLoad?.();
  }

  /** @param {number} realDt */
  onSceneUpdate(realDt) {
    this.frameFn?.(realDt);
  }

  /** Sync views to the world. Read-only access to game state. */
  update(realDt, _simDt) {
    this.views?.update(realDt);
    // Real-time: effects keep running during hitstop and slow-mo.
    const t = this.toolkit;
    if (t) { t.particles.update(realDt); t.floatText.update(realDt); t.cameraFx.update(realDt); }
    this.post?.update(realDt);
  }

  /**
   * Debug hook (window.__jam.fx.debug): fire one effect at the player. Not used by gameplay.
   * @param {'sparks'|'dust'|'ring'|'burst'|'puff'|'shards'|'text'|'shake'|'zoom'|'flash'} name
   */
  debug(name) {
    const t = this.toolkit;
    if (!t) return false;
    const p = this.game.world.player;
    const x = Math.round(p.x);
    const y = Math.round(p.y - p.z);
    if (name === 'text') t.floatText.spawn('42', x, y - 12, 'damage');
    else if (name === 'shake') t.cameraFx.shake(0.6);
    else if (name === 'zoom') t.cameraFx.punchZoom(0.12, 0.2);
    else if (name === 'flash') return t.cameraFx.flash(0xffffff, 0.12);
    else t.particles.emit(name, x, y);
    return true;
  }

  /** Phaser renders after scene.update on its own; kept for the documented API. */
  render() {}
}
