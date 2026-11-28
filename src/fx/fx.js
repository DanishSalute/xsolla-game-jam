// Fx facade (lane B). Owns Phaser: the game instance, the world scene, sprites and effects.
// Skeleton version: arena placeholder + a box that follows the player. Task 11 replaces the
// internals with stage/assets/views; the public methods below stay the same.
//
// Phaser drives the frame loop: the world scene's update() calls the frame function from main.js.
// Phaser's keyboard is OFF: core/input.js owns keys (Phaser 4 skips events already preventDefault-ed).
// Phaser audio is OFF: lane C plays sound with its own WebAudio player (src/ui/audio.js).
import Phaser from 'phaser';
import { WORLD, LAYERS, PALETTE } from '../core/config.js';
import { FX_TUNING } from './tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;
const depthOf = (layer, y) => layer * FX_TUNING.depth.perLayer + y;

class WorldScene extends Phaser.Scene {
  /** @param {Fx} fx */
  constructor(fx) {
    super('world');
    this.fx = fx;
  }

  create() {
    this.fx.onSceneCreate(this);
  }

  /** @param {number} _time @param {number} delta ms */
  update(_time, delta) {
    this.fx.onSceneUpdate(delta / 1000);
  }
}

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
    /** @type {((realDt: number) => void)|null} */
    this.frameFn = null;
    this.views = {};
  }

  /** Creates the Phaser game and resolves once the world scene exists. */
  load() {
    return new Promise((resolve) => {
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

  /** @param {(realDt: number) => void} frameFn called once per rendered frame */
  start(frameFn) {
    this.frameFn = frameFn;
  }

  /** @param {WorldScene} scene */
  onSceneCreate(scene) {
    this.scene = scene;
    const a = WORLD.ARENA;
    // Placeholder arena: wall strip + sand floor. Task 11/12b replace with sprites.
    scene.add.rectangle(0, 0, WORLD.W, a.y, hex(PALETTE.stone)).setOrigin(0).setDepth(depthOf(LAYERS.FLOOR, 0));
    scene.add.rectangle(a.x, a.y, a.w, a.h, hex(PALETTE.sand)).setOrigin(0).setDepth(depthOf(LAYERS.FLOOR, 1));
    const s = FX_TUNING.placeholder.playerSize;
    this.views.player = scene.add.rectangle(0, 0, s, s, hex(PALETTE.bone)).setStrokeStyle(1, hex(PALETTE.ink));
    this._resolveLoad?.();
  }

  /** @param {number} realDt */
  onSceneUpdate(realDt) {
    this.frameFn?.(realDt);
  }

  /** Sync views to the world. Read-only access to game state. */
  update(realDt, simDt) {
    const p = this.game.world.player;
    const v = this.views.player;
    if (!v) return;
    v.setPosition(Math.round(p.x), Math.round(p.y - p.z));
    v.setDepth(depthOf(LAYERS.ACTOR, p.y));
  }

  /** Phaser renders after scene.update on its own; kept for the documented API. */
  render() {}
}
