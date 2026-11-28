// Particles (lane B): one reusable Phaser emitter per preset, created once; plus a pooled expanding ring.
// emit() never creates objects after construction (explode into the existing emitter).
import Phaser from 'phaser';
import { LAYERS } from '../core/config.js';
import { FX_TUNING } from './tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;
const range = ([a, b]) => ({ min: a, max: b });
const TEX = 'fx-px';

export class Particles {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const T = FX_TUNING.particles;
    this.scene = scene;
    const depth = LAYERS.PARTICLE * FX_TUNING.depth.perLayer;
    if (!scene.textures.exists(TEX)) {
      const g = scene.make.graphics({ add: false });
      g.fillStyle(0xffffff, 1).fillRect(0, 0, 3, 3).generateTexture(TEX, 3, 3);
      g.destroy();
    }
    /** @type {Record<string, Phaser.GameObjects.Particles.ParticleEmitter>} */
    this.emitters = {};
    /** Per-emit colour (0xRRGGBB) read by each emitter's tint function; null = the preset's own tints. */
    this.override = null;
    for (const [name, p] of Object.entries(T.presets)) {
      const tints = p.tint.map(hex);
      this.emitters[name] = scene.add.particles(0, 0, TEX, {
        emitting: false,
        lifespan: range(p.life),
        speed: range(p.speed),
        scale: { start: p.scale[0], end: p.scale[1] },
        alpha: { start: p.alpha?.[0] ?? 1, end: p.alpha?.[1] ?? 0 },
        gravityY: p.gravityY,
        // Phaser 4 ignores setParticleTint() at emit time; a function-valued tint is evaluated per particle.
        tint: { onEmit: () => this.override ?? tints[(Math.random() * tints.length) | 0] },
        maxParticles: 0,
      }).setDepth(depth);
    }
    // Ring: a few stroked circles reused in turn.
    this.rings = [];
    for (let i = 0; i < T.ring.pool; i++) {
      const c = scene.add.circle(0, 0, T.ring.radius).setStrokeStyle(T.ring.width, hex(T.ring.color)).setDepth(depth + 1).setVisible(false);
      this.rings.push({ shape: c, t: 0, life: 0, radius: T.ring.radius });
    }
    this.nextRing = 0;
  }

  /** Total live particles across all emitters (tests and the cap). */
  get alive() {
    let n = 0;
    for (const e of Object.values(this.emitters)) n += e.getAliveParticleCount?.() ?? 0;
    return n;
  }

  /**
   * @param {string} preset sparks | dust | burst | puff | shards | ring
   * @param {number} x @param {number} y
   * @param {{ count?: number, color?: string, radius?: number }} [opts]
   */
  emit(preset, x, y, opts = {}) {
    if (preset === 'ring') return this._ring(x, y, opts);
    const e = this.emitters[preset];
    if (!e) return;
    const p = FX_TUNING.particles.presets[preset];
    const want = opts.count ?? p.count;
    const room = FX_TUNING.particles.maxAlive - this.alive;
    const n = Math.min(want, Math.max(0, room));
    if (n <= 0) return;
    this.override = opts.color ? hex(opts.color) : null;
    e.explode(n, x, y);
    this.override = null;
  }

  _ring(x, y, opts) {
    const T = FX_TUNING.particles.ring;
    const r = this.rings[this.nextRing];
    this.nextRing = (this.nextRing + 1) % this.rings.length;
    r.t = 0;
    r.life = T.life;
    r.radius = opts.radius ?? T.radius;
    r.shape.setPosition(Math.round(x), Math.round(y)).setVisible(true);
    r.shape.setStrokeStyle(T.width, hex(opts.color ?? T.color));
    r.shape.setScale(T.from).setAlpha(1);
  }

  /** @param {number} dt real seconds */
  update(dt) {
    const T = FX_TUNING.particles.ring;
    for (const r of this.rings) {
      if (!r.shape.visible) continue;
      r.t += dt;
      const k = Math.min(1, r.t / r.life);
      r.shape.setScale(T.from + (T.to - T.from) * (1 - (1 - k) * (1 - k)));
      r.shape.setAlpha(1 - k);
      if (k >= 1) r.shape.setVisible(false);
    }
  }

  clear() {
    for (const e of Object.values(this.emitters)) e.killAll();
    for (const r of this.rings) r.shape.setVisible(false);
  }

  destroy() {
    for (const e of Object.values(this.emitters)) e.destroy();
    for (const r of this.rings) r.shape.destroy();
  }
}
