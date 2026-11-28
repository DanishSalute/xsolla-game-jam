// Projectile views (lane B): one pooled body + shadow per live projectile, keyed by entity id.
// Body at (x, y - z), shadow at (x, y). Unused views are hidden and reused, never re-created.
// Flight look (B13, per sprite in FX_TUNING.projectile.looks): the magic ball turns to face its flight
// and stretches with speed, the bubble wobbles like jelly, the potion spins; textured projectiles get an
// additive glow halo and a pooled afterimage trail.
import Phaser from 'phaser';
import { LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';
import { Shadow } from './shadow.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;
const NO_LOOK = { wobbleAmp: 0, wobbleHz: 0, spin: 0, face: false, glow: null, trail: null };

export class ProjectileViews {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    /** @type {Map<number, object>} */
    this.active = new Map();
    this.free = [];
    this._seen = new Set();
    /** Afterimage pool: { img, life, max, a, s } */
    this.ghosts = [];
    this.ghostFree = [];
  }

  get count() { return this.active.size; }

  /** @param {import('../../core/types.js').ProjectileView[]} list */
  sync(list) {
    const T = FX_TUNING.projectile;
    const dt = Math.min(0.05, (this.scene.game.loop.delta || 16) / 1000);
    const seen = this._seen;
    seen.clear();
    for (const p of list) {
      seen.add(p.id);
      let v = this.active.get(p.id);
      if (!v) { v = this._take(p); this.active.set(p.id, v); }
      const x = p.x, y = p.y - p.z;
      const depth = LAYERS.PROJECTILE * FX_TUNING.depth.perLayer + p.y;
      v.body.setPosition(Math.round(x), Math.round(y)).setDepth(depth);
      v.shadow.sync(p.x, p.y, p.z);
      if (v.textured) this._animate(v, x, y, depth, dt, T);
    }
    for (const [id, v] of this.active) {
      if (seen.has(id)) continue;
      this.active.delete(id);
      v.body.setVisible(false);
      if (v.glow) v.glow.setVisible(false);
      v.shadow.setVisible(false);
      this.free.push(v);
    }
    this._updateGhosts(dt);
  }

  _animate(v, x, y, depth, dt, T) {
    const L = v.look;
    v.age += dt;
    let vx = 0, vy = 0;
    if (v.hasPrev && dt > 0) { vx = (x - v.px) / dt; vy = (y - v.py) / dt; }
    v.px = x; v.py = y; v.hasPrev = true;
    const speed = Math.hypot(vx, vy);
    if (speed > 1) v.dir = Math.atan2(vy, vx);

    let sx = 1, sy = 1, rot = 0;
    if (L.face) {
      const k = Math.min(T.maxStretch, speed * T.stretch); // longer along the flight, thinner across it
      sx = 1 + k; sy = 1 / Math.sqrt(1 + k); rot = v.dir;
    }
    if (L.wobbleAmp) {
      const w = Math.sin(v.age * L.wobbleHz * Math.PI * 2 + v.seed) * L.wobbleAmp;
      sx *= 1 + w; sy *= 1 - w;
    }
    if (L.spin) rot = v.seed + v.age * L.spin;
    v.body.setRotation(rot).setScale(sx, sy);

    if (v.glow) {
      const pulse = 1 + Math.sin(v.age * T.glowPulseHz * Math.PI * 2 + v.seed) * T.glowPulse;
      v.glow.setPosition(Math.round(x), Math.round(y)).setDepth(depth - 1)
        .setRotation(rot).setScale(sx * T.glowScale * pulse, sy * T.glowScale * pulse);
    }
    if (L.trail) {
      v.trailT -= dt;
      if (v.trailT <= 0 && speed > 1) {
        v.trailT = T.trailEvery;
        this._ghost(v, x, y, depth - 2, rot, sx, sy, T);
      }
    }
  }

  _ghost(v, x, y, depth, rot, sx, sy, T) {
    let g = this.ghostFree.pop();
    if (!g) {
      if (this.ghosts.length >= T.trailPool) return; // cap: skip rather than allocate
      g = { img: this.scene.add.image(0, 0, v.sprite), life: 0, max: 0, a: 0, sx: 1, sy: 1 };
    }
    g.img.setTexture(v.sprite).setTint(v.trailTint).setBlendMode(Phaser.BlendModes.ADD)
      .setPosition(Math.round(x), Math.round(y)).setDepth(depth).setRotation(rot).setVisible(true);
    g.life = g.max = T.trailLife; g.a = T.trailAlpha; g.sx = sx; g.sy = sy;
    this.ghosts.push(g);
  }

  _updateGhosts(dt) {
    const T = FX_TUNING.projectile;
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.life -= dt;
      if (g.life <= 0) {
        g.img.setVisible(false);
        this.ghosts[i] = this.ghosts[this.ghosts.length - 1];
        this.ghosts.pop();
        this.ghostFree.push(g);
        continue;
      }
      const k = g.life / g.max; // 1 -> 0
      const s = T.trailScale + (1 - T.trailScale) * k;
      g.img.setAlpha(g.a * k).setScale(g.sx * s, g.sy * s);
    }
  }

  _take(p) {
    const T = FX_TUNING.projectile;
    const textured = hasTexture(this.scene, p.sprite);
    let v = this.free.pop();
    if (v && (v.textured !== textured || (textured && v.sprite !== p.sprite))) {
      v.body.destroy(); if (v.glow) v.glow.destroy(); v.shadow.destroy(); v = null; // different look: rebuild (rare)
    }
    if (!v) {
      const color = p.team === 'player' ? PALETTE.perfect : PALETTE.magic;
      const look = (textured && T.looks[p.sprite]) || NO_LOOK;
      const body = textured
        ? this.scene.add.sprite(0, 0, p.sprite)
        : this.scene.add.rectangle(0, 0, T.size, T.size, hex(color)).setStrokeStyle(1, hex(PALETTE.ink));
      const glow = textured && look.glow
        ? this.scene.add.image(0, 0, p.sprite).setTint(hex(look.glow)).setBlendMode(Phaser.BlendModes.ADD).setAlpha(T.glowAlpha)
        : null;
      v = { body, glow, shadow: new Shadow(this.scene, T.shadowRadius), sprite: p.sprite, textured, look,
        trailTint: look.trail ? hex(look.trail) : 0xffffff };
    }
    v.age = 0; v.hasPrev = false; v.px = 0; v.py = 0; v.dir = 0; v.trailT = 0;
    v.seed = (p.id * 2.399) % (Math.PI * 2); // golden-angle spread so a volley doesn't wobble in sync
    v.body.setVisible(true).setRotation(0).setScale(1);
    if (v.glow) v.glow.setVisible(true);
    v.shadow.setVisible(true);
    return v;
  }

  destroy() {
    for (const v of [...this.active.values(), ...this.free]) {
      v.body.destroy(); if (v.glow) v.glow.destroy(); v.shadow.destroy();
    }
    for (const g of [...this.ghosts, ...this.ghostFree]) g.img.destroy();
    this.active.clear();
    this.free.length = 0;
    this.ghosts.length = 0;
    this.ghostFree.length = 0;
  }
}
