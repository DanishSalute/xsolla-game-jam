// Projectile + puddle views (lane B): bubbles, magic balls and the witch's puddles, drawn with
// Graphics until lane C's sprites exist. Bodies at y - z, shadows on the floor.
import { LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const LOOK = {
  'projectile.bubble': { fill: 0x8fd3ff, core: 0xe8f7ff },
  'projectile.magicBall': { fill: 0xb36bff, core: 0xf3e2ff },
};
const DEFAULT = { fill: 0xffb36b, core: 0xfff3d6 };

export class ProjectileView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const d = FX_TUNING.depth.perLayer;
    this.shadows = scene.add.graphics().setDepth(LAYERS.SHADOW * d + 9000);
    this.g = scene.add.graphics().setDepth(LAYERS.PROJECTILE * d);
    this.time = 0;
  }

  /** @param {Iterable<import('../../core/types.js').ProjectileView>} projectiles @param {number} dt */
  sync(projectiles, dt) {
    this.time += dt;
    const g = this.g, sh = this.shadows;
    g.clear(); sh.clear();
    for (const p of projectiles) {
      if (!p.alive) continue;
      const look = LOOK[p.sprite] ?? DEFAULT;
      const y = p.y - p.z;
      sh.fillStyle(0x000000, 0.25).fillEllipse(p.x, p.y, p.radius * 2, p.radius * 0.8);
      const pulse = 1 + Math.sin(this.time * 18 + p.id) * 0.08;
      g.fillStyle(look.fill, 0.9).fillCircle(p.x, y, p.radius * pulse);
      g.fillStyle(look.core, 1).fillCircle(p.x - p.radius * 0.25, y - p.radius * 0.25, p.radius * 0.4);
    }
  }

  destroy() { this.g.destroy(); this.shadows.destroy(); }
}

export class HazardView {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.g = scene.add.graphics().setDepth(LAYERS.DECAL * FX_TUNING.depth.perLayer + 5000);
    this.time = 0;
  }

  /** @param {import('../../core/types.js').HazardView[]} hazards @param {number} dt */
  sync(hazards, dt) {
    this.time += dt;
    const g = this.g;
    g.clear();
    for (const h of hazards) {
      const life = 1 - h.t / h.duration;
      const fadeIn = Math.min(1, h.t / 0.15);
      const a = Math.min(fadeIn, Math.min(1, life * 3));
      g.fillStyle(0x5a2a7a, 0.55 * a).fillEllipse(h.x, h.y, h.radius * 2, h.radius * 1.3);
      g.fillStyle(0x9b6bff, 0.45 * a).fillEllipse(h.x, h.y, h.radius * 1.6, h.radius * 1.0);
      for (let i = 0; i < 4; i++) {
        const ang = this.time * 1.5 + i * 1.7;
        const r = (Math.sin(this.time * 3 + i) * 0.5 + 0.5) * 2 + 1;
        g.fillStyle(0xd9c2ff, 0.7 * a).fillCircle(h.x + Math.cos(ang) * h.radius * 0.5, h.y + Math.sin(ang) * h.radius * 0.3, r);
      }
    }
  }

  destroy() { this.g.destroy(); }
}
