// Arena view (lane B): wall strip + sand floor. Gate and crowd come in task 12b.
import Phaser from 'phaser';
import { WORLD, LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class ArenaView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const a = WORLD.ARENA;
    const d = (layer, y) => layer * FX_TUNING.depth.perLayer + y;
    this.wall = scene.add.rectangle(0, 0, WORLD.W, a.y, hex(PALETTE.stone)).setOrigin(0).setDepth(d(LAYERS.FLOOR, 0));
    this.floor = scene.add.rectangle(a.x, a.y, a.w, a.h, hex(PALETTE.sand)).setOrigin(0).setDepth(d(LAYERS.FLOOR, 1));
  }

  destroy() {
    this.wall.destroy();
    this.floor.destroy();
  }
}
