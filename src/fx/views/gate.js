// Gate (lane B): a dark door in the wall strip. open() slides it up, holds, then closes again.
// Driven by dt; `state` is readable by tests: 'closed' | 'opening' | 'open' | 'closing'.
import Phaser from 'phaser';
import { WORLD, LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class Gate {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const G = FX_TUNING.gate;
    const depth = LAYERS.FLOOR * FX_TUNING.depth.perLayer + 2;
    this.x = WORLD.W / 2;
    this.bottom = WORLD.ARENA.y;
    this.frame = scene.add.rectangle(this.x, this.bottom, G.w + 6, G.h + 4, hex(G.frame)).setOrigin(0.5, 1).setDepth(depth);
    this.door = scene.add.rectangle(this.x, this.bottom, G.w, G.h, hex(G.color)).setOrigin(0.5, 1).setDepth(depth + 1);
    this.state = 'closed';
    this.t = 0;
    this.closed = 1;
    this.bars = null;
    this.art = false;
    const P = FX_TUNING.pitArt;
    if (scene.textures.exists(P.key)) {
      // Pit art: the painted portcullis is cut out as its own frame and slides up over a dark passage.
      const p = P.portcullis;
      const tex = scene.textures.get(P.key);
      if (!tex.has('portcullis')) tex.add('portcullis', 0, p.x, p.y, p.w, p.h);
      this.passage = scene.add.rectangle(P.x + p.x, P.y + p.y, p.w, p.h, 0x0e0f17).setOrigin(0).setDepth(depth);
      this.bars = scene.add.image(P.x + p.x, P.y + p.y, P.key, 'portcullis').setOrigin(0).setDepth(depth + 1);
      this.barsY = P.y + p.y;
    }
    this._apply(1);
  }

  /** Door height fraction: 1 = closed (full height), 0 = open (slid up out of view). */
  _apply(closedFrac) {
    this.closed = closedFrac;
    this.door.setScale(1, Math.max(0.001, closedFrac));
    this.door.setVisible(!this.art && closedFrac > 0.01);
    if (this.bars) {
      const h = this.bars.height, lift = Math.round((1 - closedFrac) * h);
      this.bars.setY(this.barsY - lift).setCrop(0, lift, this.bars.width, h - lift);
      this.bars.setVisible(this.art && closedFrac > 0.01);
    }
  }

  /** Pit art on: use the painted portcullis instead of the plain door (no-op without the art). */
  setArt(on) {
    this.art = on && !!this.bars;
    this.frame.setVisible(!this.art);
    if (this.passage) this.passage.setVisible(this.art);
    this._apply(this.closed);
  }

  /** Recolour for another map (css hex strings): the stone gate becomes a cave mouth in the meadow. */
  setStyle(frame, door) {
    this.frame.setFillStyle(hex(frame));
    this.door.setFillStyle(hex(door));
  }

  open() { this.state = 'opening'; this.t = 0; }

  reset() { this.state = 'closed'; this.t = 0; this._apply(1); }

  /** @param {number} dt real seconds */
  update(dt) {
    const G = FX_TUNING.gate;
    if (this.state === 'closed') return;
    this.t += dt;
    if (this.state === 'opening') {
      this._apply(1 - Math.min(1, this.t / G.openTime));
      if (this.t >= G.openTime) { this.state = 'open'; this.t = 0; }
    } else if (this.state === 'open') {
      if (this.t >= G.holdOpen) { this.state = 'closing'; this.t = 0; }
    } else if (this.state === 'closing') {
      this._apply(Math.min(1, this.t / G.closeTime));
      if (this.t >= G.closeTime) { this.state = 'closed'; this.t = 0; }
    }
  }

  destroy() { this.frame.destroy(); this.door.destroy(); this.bars?.destroy(); this.passage?.destroy(); }
}
