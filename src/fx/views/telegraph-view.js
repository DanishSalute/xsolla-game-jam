// Telegraph view (lane B): one Graphics object redrawn each frame for every live telegraph.
// Fill grows with t/duration; once locked the shape turns red and blinks slowly (<= 3 Hz).
import Phaser from 'phaser';
import { LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class TelegraphView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.g = scene.add.graphics().setDepth(LAYERS.DECAL * FX_TUNING.depth.perLayer);
    this.drawn = 0;
  }

  /** @param {import('../../core/types.js').TelegraphView[]} list @param {number} time real seconds */
  sync(list, time) {
    const T = FX_TUNING.telegraph;
    const g = this.g;
    g.clear();
    this.drawn = list.length;
    for (const tg of list) {
      const k = Math.min(1, tg.t / tg.duration);
      const blinkOff = tg.locked && Math.floor(time * T.lockBlinkHz * 2) % 2 === 1;
      const color = hex(tg.locked ? T.lockColor : T.color);
      const a = blinkOff ? T.lockLow : 1;
      g.lineStyle(1, color, T.outlineAlpha * a);
      g.fillStyle(color, T.fillAlpha * a);
      this._shape(g, tg.shape, k);
    }
  }

  /** @param {Phaser.GameObjects.Graphics} g @param {any} s @param {number} k fill 0..1 */
  _shape(g, s, k) {
    if (s.type === 'circle') {
      g.strokeCircle(s.x, s.y, s.r);
      g.fillCircle(s.x, s.y, s.r * k);
    } else if (s.type === 'capsule') {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
      const len = Math.hypot(dx, dy) || 1;
      const px = (-dy / len) * s.r, py = (dx / len) * s.r;
      const ex = s.x1 + dx * k, ey = s.y1 + dy * k; // fill grows from the start toward the end
      g.strokeCircle(s.x1, s.y1, s.r).strokeCircle(s.x2, s.y2, s.r);
      g.lineBetween(s.x1 + px, s.y1 + py, s.x2 + px, s.y2 + py);
      g.lineBetween(s.x1 - px, s.y1 - py, s.x2 - px, s.y2 - py);
      g.fillCircle(s.x1, s.y1, s.r);
      g.fillPoints([{ x: s.x1 + px, y: s.y1 + py }, { x: ex + px, y: ey + py },
        { x: ex - px, y: ey - py }, { x: s.x1 - px, y: s.y1 - py }], true);
      g.fillCircle(ex, ey, s.r);
    } else if (s.type === 'rays') {
      const n = s.count;
      for (let i = 0; i < n; i++) {
        const ang = s.ring ? s.angle + (i / n) * Math.PI * 2
          : s.angle + (n > 1 ? (i / (n - 1) - 0.5) * 2 * s.spread : 0);
        const len = s.length * (0.3 + 0.7 * k);
        g.lineBetween(s.x, s.y, s.x + Math.cos(ang) * len, s.y + Math.sin(ang) * len);
      }
    }
  }

  destroy() { this.g.destroy(); }
}
