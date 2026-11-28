// Hazard view (lane B): puddles on the floor, sprite when hazard.acid exists, fallback to Graphics.
import Phaser from 'phaser';
import { LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';

export class HazardView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.depth = LAYERS.DECAL * FX_TUNING.depth.perLayer + 1;
    this.g = scene.add.graphics().setDepth(this.depth);
    this.color = Phaser.Display.Color.HexStringToColor(PALETTE.magic).color;
    this.drawn = 0;
    this.sprites = [];
  }

  /** @param {import('../../core/types.js').HazardView[]} list */
  sync(list) {
    const H = FX_TUNING.hazard;
    const g = this.g;
    g.clear();
    this.drawn = list.length;
    const useSprite = hasTexture(this.scene, 'hazard.acid');

    if (useSprite) {
      while (this.sprites.length < list.length) {
        const s = this.scene.add.sprite(0, 0, 'hazard.acid').setDepth(this.depth);
        if (this.scene.anims.exists('hazard.acid:bubble')) {
          s.play('hazard.acid:bubble');
        }
        this.sprites.push(s);
      }
      for (let i = 0; i < this.sprites.length; i++) {
        const s = this.sprites[i];
        if (i < list.length) {
          const h = list[i];
          const left = 1 - h.t / h.duration;
          const fade = Math.min(1, left / H.fadeFrac);
          const scale = h.radius / 36;
          s.setPosition(Math.round(h.x), Math.round(h.y));
          s.setScale(scale);
          s.setAlpha(fade);
          s.setVisible(true);
        } else {
          s.setVisible(false);
        }
      }
    } else {
      for (const s of this.sprites) s.setVisible(false);
      for (const h of list) {
        const left = 1 - h.t / h.duration;
        const fade = Math.min(1, left / H.fadeFrac);
        g.fillStyle(this.color, H.alpha * fade).fillCircle(h.x, h.y, h.radius);
        g.lineStyle(1, this.color, fade).strokeCircle(h.x, h.y, h.radius);
      }
    }
  }

  destroy() {
    this.g.destroy();
    for (const s of this.sprites) s.destroy();
    this.sprites = [];
  }
}
