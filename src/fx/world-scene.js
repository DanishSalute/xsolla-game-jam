// The one Phaser scene (lane B). Phaser drives the frame: update() forwards to the frame function.
import Phaser from 'phaser';
import { queueManifest, createAnims, makePlaceholderTextures } from './assets.js';

export class WorldScene extends Phaser.Scene {
  /** @param {import('./fx.js').Fx} fx */
  constructor(fx) {
    super('world');
    this.fx = fx;
  }

  preload() {
    queueManifest(this, this.fx.manifest);
  }

  create() {
    createAnims(this, this.fx.manifest);
    makePlaceholderTextures(this);
    this.fx.onSceneCreate(this);
  }

  /** @param {number} _time @param {number} delta ms */
  update(_time, delta) {
    this.fx.onSceneUpdate(delta / 1000);
  }
}
