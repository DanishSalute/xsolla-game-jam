// World-space floating text (lane B): damage numbers, "PERFECT!", "SKILL READY", ...
import { LAYERS } from '../core/config.js';
import { FX_TUNING } from './tuning.js';

export class FloatText {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.depth = LAYERS.TEXT * FX_TUNING.depth.perLayer;
  }

  /**
   * @param {string} text
   * @param {number} x @param {number} y
   * @param {{ size?: number, color?: string, rise?: number, ms?: number, pop?: number }} [o]
   */
  spawn(text, x, y, { size = 10, color = '#ffffff', rise = 18, ms = 750, pop = 1.4 } = {}) {
    const t = this.scene.add.text(Math.round(x), Math.round(y), text, {
      fontFamily: 'ui-monospace, Consolas, monospace', fontSize: `${size}px`, fontStyle: 'bold',
      color, stroke: '#0e0f17', strokeThickness: Math.max(2, Math.round(size / 4)),
    }).setOrigin(0.5).setDepth(this.depth).setResolution(4).setScale(pop);
    this.scene.tweens.add({ targets: t, scale: 1, duration: 120, ease: 'Back.Out' });
    this.scene.tweens.add({
      targets: t, y: t.y - rise, alpha: 0, delay: ms * 0.45, duration: ms * 0.55, ease: 'Quad.In',
      onComplete: () => t.destroy(),
    });
    return t;
  }
}
