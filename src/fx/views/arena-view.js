// Arena view (lane B): code-drawn gladiator pit until lane C's arena art exists. Stone-brick wall with
// torches, sand floor tiles, a dark rim. Gate and crowd come in task 12b. Drawn once, torches flicker.
import Phaser from 'phaser';
import { WORLD, LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;
const TILE = 16;

export class ArenaView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const a = WORLD.ARENA;
    const d = (layer, y) => layer * FX_TUNING.depth.perLayer + y;
    const g = scene.add.graphics().setDepth(d(LAYERS.FLOOR, 0));

    // Night sky strip + wall.
    g.fillStyle(hex(PALETTE.night), 1).fillRect(0, 0, WORLD.W, WORLD.H);
    g.fillStyle(0x2b2f3d, 1).fillRect(0, 10, WORLD.W, a.y - 10);
    for (let row = 0; row * 8 + 10 < a.y; row++) {
      const y = 10 + row * 8;
      const off = row % 2 ? 8 : 0;
      for (let x = -off; x < WORLD.W; x += 16) {
        g.fillStyle(row % 3 === 0 ? 0x5b6070 : 0x6b6f80, 1).fillRect(x + 1, y + 1, 14, 6);
      }
    }
    g.fillStyle(0x0e0f17, 1).fillRect(0, a.y - 3, WORLD.W, 3); // wall foot shadow

    // Sand floor tiles + rim.
    g.fillStyle(0x6e5534, 1).fillRect(a.x - 4, a.y, a.w + 8, a.h + 4);
    for (let y = a.y; y < a.y + a.h; y += TILE) {
      for (let x = a.x; x < a.x + a.w; x += TILE) {
        const even = ((x - a.x) / TILE + (y - a.y) / TILE) % 2 === 0;
        g.fillStyle(even ? hex(PALETTE.sand) : 0xd1ad70, 1).fillRect(x, y, Math.min(TILE, a.x + a.w - x), Math.min(TILE, a.y + a.h - y));
      }
    }
    // A few pebbles so the floor isn't flat.
    const rng = new Phaser.Math.RandomDataGenerator(['arena']);
    for (let i = 0; i < 40; i++) {
      g.fillStyle(rng.pick([0xb8935a, 0xe8cf9a, 0xa88550]), 1)
        .fillRect(Math.round(rng.between(a.x + 2, a.x + a.w - 4)), Math.round(rng.between(a.y + 2, a.y + a.h - 4)), 2, 1);
    }
    this.g = g;

    // Torches on the wall (flicker in update()).
    this.torches = [0.15, 0.38, 0.62, 0.85].map((f) => {
      const x = Math.round(WORLD.W * f);
      g.fillStyle(0x3b2a20, 1).fillRect(x - 1, 24, 3, 10);
      return scene.add.circle(x, 22, 4, 0xff9a3c, 1).setDepth(d(LAYERS.FLOOR, 2));
    });
    this.glow = this.torches.map((t) => scene.add.circle(t.x, t.y, 14, 0xff9a3c, 0.15).setDepth(d(LAYERS.FLOOR, 1)));
    this.time = 0;
  }

  /** @param {number} dt real seconds */
  update(dt) {
    this.time += dt;
    this.torches.forEach((t, i) => {
      const f = 0.8 + 0.2 * Math.sin(this.time * 13 + i * 2.1) + 0.1 * Math.sin(this.time * 31 + i);
      t.setScale(f);
      this.glow[i].setScale(f).setAlpha(0.12 + 0.06 * f);
    });
  }

  destroy() {
    this.g.destroy();
    for (const t of this.torches) t.destroy();
    for (const t of this.glow) t.destroy();
  }
}
