// Particles and one-shot shapes (lane B): pixel bursts, expanding rings, slash arcs.
// One Phaser emitter per colour/speed preset, created on first use and reused.
import { LAYERS } from '../core/config.js';
import { FX_TUNING } from './tuning.js';

export class Particles {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.emitters = new Map();
    this.depth = LAYERS.PARTICLE * FX_TUNING.depth.perLayer;
  }

  emitter(color, speed) {
    const key = `${color}|${speed}`;
    let e = this.emitters.get(key);
    if (!e) {
      e = this.scene.add.particles(0, 0, 'px', {
        speed: { min: 30 * speed, max: 150 * speed },
        angle: { min: 0, max: 360 },
        lifespan: { min: 280, max: 650 },
        scale: { start: 1.6, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: color,
        emitting: false,
      }).setDepth(this.depth);
      this.emitters.set(key, e);
    }
    return e;
  }

  /** Pixel burst. @param {number} color 0xRRGGBB @param {number} [speed] multiplier */
  burst(x, y, color, count, speed = 1) {
    this.emitter(color, speed).explode(count, x, y);
  }

  /** Expanding, fading ring. */
  ring(x, y, color, radius, ms = 400, width = 3) {
    const g = this.scene.add.graphics().setDepth(this.depth);
    this.scene.tweens.addCounter({
      from: 0, to: 1, duration: ms,
      onUpdate: (tw) => {
        const v = tw.getValue();
        g.clear().lineStyle(width * (1 - v) + 1, color, 1 - v).strokeCircle(x, y, 6 + radius * v);
      },
      onComplete: () => g.destroy(),
    });
  }

  /** Slash arc around (x, y) facing `angle`. */
  arc(x, y, radius, angle, color = 0xffffff, ms = 140, spread = 0.9) {
    const g = this.scene.add.graphics().setDepth(this.depth);
    this.scene.tweens.addCounter({
      from: 0, to: 1, duration: ms,
      onUpdate: (tw) => {
        const v = tw.getValue();
        g.clear().lineStyle(4 * (1 - v) + 1, color, 1 - v * 0.8);
        g.beginPath();
        g.arc(x, y, radius, angle - spread, angle + spread, false);
        g.strokePath();
      },
      onComplete: () => g.destroy(),
    });
  }
}
