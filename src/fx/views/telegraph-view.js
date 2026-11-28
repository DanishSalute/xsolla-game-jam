// Telegraph view (lane B): draws every world.telegraphs entry. The shape IS the hitbox the resolver
// tests, so what the player sees is exactly what hits them. Fill grows with t / duration;
// orange while the aim tracks, red and blinking once locked. One Graphics, redrawn each frame.
import { LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const TRACK = 0xff8c5a;
const LOCK = 0xff4646;

export class TelegraphView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.g = scene.add.graphics().setDepth(LAYERS.DECAL * FX_TUNING.depth.perLayer);
    this.time = 0;
  }

  /** @param {import('../../core/types.js').TelegraphView[]} telegraphs @param {number} dt */
  sync(telegraphs, dt) {
    this.time += dt;
    const g = this.g;
    g.clear();
    for (const t of telegraphs) {
      const p = Math.min(1, t.t / t.duration);
      const color = t.locked ? LOCK : TRACK;
      const blink = t.locked && Math.floor(this.time * 20) % 2 === 0 ? 0.15 : 0;
      const s = t.shape;
      if (s.type === 'circle') {
        g.fillStyle(color, 0.12 + blink).fillCircle(s.x, s.y, s.r);
        g.fillStyle(color, 0.38).fillCircle(s.x, s.y, s.r * p);
        g.lineStyle(1, color, 0.9).strokeCircle(s.x, s.y, s.r);
      } else if (s.type === 'capsule') {
        this.capsule(s, color, 0.12 + blink, 1);
        this.capsule(s, color, 0.38, p);
      } else if (s.type === 'rays') {
        const n = s.ring ? s.count : s.count;
        const len = 20 + s.length * p;
        g.lineStyle(2, color, 0.35 + 0.5 * p);
        for (let i = 0; i < n; i++) {
          const a = s.ring ? s.angle + (i * Math.PI * 2) / n : s.angle + (i - (n - 1) / 2) * s.spread;
          g.lineBetween(s.x, s.y, s.x + Math.cos(a) * len, s.y + Math.sin(a) * len);
        }
      }
    }
  }

  /** Filled lane from (x1,y1) toward (x2,y2), `frac` of its length, width 2r with round ends. */
  capsule(s, color, alpha, frac) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const ex = s.x1 + dx * frac, ey = s.y1 + dy * frac;
    const nx = -uy * s.r, ny = ux * s.r;
    this.g.fillStyle(color, alpha);
    this.g.fillPoints([
      { x: s.x1 + nx, y: s.y1 + ny }, { x: ex + nx, y: ey + ny },
      { x: ex - nx, y: ey - ny }, { x: s.x1 - nx, y: s.y1 - ny },
    ], true);
    this.g.fillCircle(ex, ey, s.r);
  }

  destroy() { this.g.destroy(); }
}
