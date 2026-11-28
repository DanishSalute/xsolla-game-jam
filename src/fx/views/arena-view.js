// Arena view (lane B): wall strip + sand floor, the gate and the crowd. The gate and crowd react to
// bus events only (no new events, nothing written to game.world).
import Phaser from 'phaser';
import { WORLD, LAYERS, PALETTE } from '../../core/config.js';
import { EVENTS } from '../../core/events.js';
import { FX_TUNING } from '../tuning.js';
import { Gate } from './gate.js';
import { Crowd } from './crowd.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class ArenaView {
  /** @param {Phaser.Scene} scene @param {import('../../core/events.js').EventBus} bus */
  constructor(scene, bus) {
    const a = WORLD.ARENA;
    const d = (layer, y) => layer * FX_TUNING.depth.perLayer + y;
    this.wall = scene.add.rectangle(0, 0, WORLD.W, a.y, hex(PALETTE.stone)).setOrigin(0).setDepth(d(LAYERS.FLOOR, 0));
    this.floor = scene.add.rectangle(a.x, a.y, a.w, a.h, hex(PALETTE.sand)).setOrigin(0).setDepth(d(LAYERS.FLOOR, 1));
    this.gate = new Gate(scene);
    this.crowd = new Crowd(scene);
    this.offs = [
      bus.on(EVENTS.RUN_START, () => { this.gate.reset(); this.crowd.resume(); }),
      bus.on(EVENTS.ROUND_INTRO, () => { this.gate.open(); this.crowd.resume(); this.crowd.cheer(); }),
      bus.on(EVENTS.ROUND_CLEAR, () => { this.crowd.resume(); this.crowd.cheer(); }),
      bus.on(EVENTS.MOB_PHASE, () => this.crowd.cheer()),
      bus.on(EVENTS.PLAYER_PERFECT_DODGE, () => this.crowd.cheer()),
      bus.on(EVENTS.MOB_HIT, (e) => { if (e?.big) this.crowd.cheer(); }),
      bus.on(EVENTS.MOB_STAGGER, (e) => { if (e?.reason === 'wall') this.crowd.cheer(); }),
      bus.on(EVENTS.PLAYER_HURT, () => this.crowd.gasp()),
      bus.on(EVENTS.MOB_DOWN, () => this.crowd.silence()),
      bus.on(EVENTS.MOB_RISE, () => this.crowd.resume()),
    ];
  }

  /** @param {number} dt real seconds */
  update(dt) {
    this.gate.update(dt);
    this.crowd.update(dt);
  }

  destroy() {
    for (const off of this.offs) off();
    this.offs.length = 0;
    this.crowd.destroy();
    this.gate.destroy();
    this.wall.destroy();
    this.floor.destroy();
  }
}
