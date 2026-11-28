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
    this._apply(1);
  }

  /** Door height fraction: 1 = closed (full height), 0 = open (slid up out of view). */
  _apply(closedFrac) {
    this.door.setScale(1, Math.max(0.001, closedFrac));
    this.door.setVisible(closedFrac > 0.01);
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

  destroy() { this.frame.destroy(); this.door.destroy(); }
}
