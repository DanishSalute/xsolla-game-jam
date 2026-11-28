// Floating text (lane B): a fixed pool of Phaser Text objects. spawn() reuses the oldest free one
// (or recycles the oldest live one when the pool is full), so object count never grows.
import Phaser from 'phaser';
import { LAYERS } from '../core/config.js';
import { FX_TUNING } from './tuning.js';

export class FloatText {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const T = FX_TUNING.text;
    this.items = [];
    for (let i = 0; i < T.pool; i++) {
      const o = scene.add.text(0, 0, '', { fontFamily: T.font, fontSize: '10px', color: '#ffffff', stroke: '#0e0f17', strokeThickness: 3 })
        .setOrigin(0.5).setDepth(LAYERS.TEXT * FX_TUNING.depth.perLayer).setVisible(false);
      this.items.push({ obj: o, t: 0, life: 0, y0: 0, busy: false });
    }
    this.next = 0;
  }

  /** Number of texts currently animating (tests). */
  get active() { let n = 0; for (const i of this.items) if (i.busy) n++; return n; }

  /** @param {string|number} text @param {number} x @param {number} y @param {'damage'|'big'|'perfect'|'ready'} [style] */
  spawn(text, x, y, style = 'damage') {
    const T = FX_TUNING.text;
    const s = T.styles[style] ?? T.styles.damage;
    let it = null;
    for (const i of this.items) if (!i.busy) { it = i; break; } // no closure per spawn
    if (!it) { it = this.items[this.next]; this.next = (this.next + 1) % this.items.length; } // recycle oldest
    it.busy = true;
    it.t = 0;
    it.life = T.life;
    it.y0 = Math.round(y);
    it.obj.setText(String(text)).setFontSize(s.size).setColor(s.color)
      .setPosition(Math.round(x), it.y0).setAlpha(1).setScale(1.3).setOrigin(0.5).setVisible(true);
    it.stack = false;
    return it;
  }

  /**
   * Fighting-game combo callout: pinned to the arena side margin, stacked, big pop-in, fades.
   * Slot = number of live stack entries, so the stack resets to the top once everything faded (combo break).
   * @param {string} text @param {'big'|'ready'|'perfect'|'damage'} [style]
   */
  stack(text, style = 'ready') {
    const T = FX_TUNING.text, S = T.stack;
    let slot = 0;
    for (const i of this.items) if (i.busy && i.stack) slot++;
    if (slot >= S.max) { // full: drop the oldest so newest shows
      let old = null;
      for (const i of this.items) if (i.busy && i.stack && (!old || i.t > old.t)) old = i;
      if (old) { old.busy = false; old.obj.setVisible(false); slot--; }
    }
    const it = this.spawn(text, S.x, S.y + slot * S.gap, style);
    it.stack = true;
    it.life = S.life;
    it.obj.setOrigin(0, 0.5).setScale(S.pop);
  }

  /** @param {number} dt real seconds */
  update(dt) {
    const T = FX_TUNING.text;
    for (const it of this.items) {
      if (!it.busy) continue;
      it.t += dt;
      const k = Math.min(1, it.t / it.life);
      if (it.stack) {
        it.obj.setScale(1 + (T.stack.pop - 1) * Math.max(0, 1 - it.t / T.stack.popTime));
        it.obj.setAlpha(k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3);
        if (k >= 1) { it.busy = false; it.stack = false; it.obj.setOrigin(0.5).setVisible(false); }
        continue;
      }
      it.obj.setY(Math.round(it.y0 - T.rise * (1 - (1 - k) * (1 - k))));
      it.obj.setScale(1 + 0.3 * Math.max(0, 1 - k * 6)); // quick pop, then settle
      it.obj.setAlpha(k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4);
      if (k >= 1) { it.busy = false; it.obj.setVisible(false); }
    }
  }

  clear() { for (const it of this.items) { it.busy = false; it.obj.setVisible(false); } }

  destroy() { for (const it of this.items) it.obj.destroy(); this.items.length = 0; }
}
