// Ground shadow (lane B): an ellipse at the entity's (x, y). The body is drawn at y - z, so the
// shadow stays on the floor and shrinks as the body rises.
import Phaser from 'phaser';
import { LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

export class Shadow {
  /** @param {Phaser.Scene} scene @param {number} radius entity radius in px */
  constructor(scene, radius) {
    const t = FX_TUNING.shadow;
    this.baseW = radius * t.widthMul;
    this.baseH = radius * t.heightMul;
    this.shape = scene.add.ellipse(0, 0, this.baseW, this.baseH, 0x000000, t.alpha);
  }

  /** @param {number} x @param {number} y floor position @param {number} z height above the floor */
  sync(x, y, z) {
    const t = FX_TUNING.shadow;
    const k = Math.max(t.minScale, 1 - z * t.zShrink);
    this.shape.setPosition(Math.round(x), Math.round(y));
    this.shape.setScale(k);
    this.shape.setAlpha(k);
    this.shape.setDepth(LAYERS.SHADOW * FX_TUNING.depth.perLayer + y);
  }

  setVisible(v) { this.shape.setVisible(v); }

  destroy() { this.shape.destroy(); }
}
