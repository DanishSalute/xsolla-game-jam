// Hazard view (lane B): puddles on the floor, redrawn each frame in one Graphics; fade out at the end.
import Phaser from 'phaser';
import { LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

export class HazardView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.g = scene.add.graphics().setDepth(LAYERS.DECAL * FX_TUNING.depth.perLayer + 1);
    this.color = Phaser.Display.Color.HexStringToColor(PALETTE.magic).color;
    this.drawn = 0;
  }

  /** @param {import('../../core/types.js').HazardView[]} list */
  sync(list) {
    const H = FX_TUNING.hazard;
    const g = this.g;
    g.clear();
    this.drawn = list.length;
    for (const h of list) {
      const left = 1 - h.t / h.duration;
      const fade = Math.min(1, left / H.fadeFrac);
      g.fillStyle(this.color, H.alpha * fade).fillCircle(h.x, h.y, h.radius);
      g.lineStyle(1, this.color, fade).strokeCircle(h.x, h.y, h.radius);
    }
  }

  destroy() { this.g.destroy(); }
}
