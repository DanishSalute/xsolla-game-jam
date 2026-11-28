// Projectile views (lane B): one pooled body + shadow per live projectile, keyed by entity id.
// Body at (x, y - z), shadow at (x, y). Unused views are hidden and reused, never re-created.
import Phaser from 'phaser';
import { LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';
import { Shadow } from './shadow.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class ProjectileViews {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    /** @type {Map<number, { body: Phaser.GameObjects.GameObject, shadow: Shadow, sprite: string }>} */
    this.active = new Map();
    this.free = [];
    this._seen = new Set();
  }

  get count() { return this.active.size; }

  /** @param {import('../../core/types.js').ProjectileView[]} list */
  sync(list) {
    const seen = this._seen;
    seen.clear();
    for (const p of list) {
      seen.add(p.id);
      let v = this.active.get(p.id);
      if (!v) { v = this._take(p); this.active.set(p.id, v); }
      v.body.setPosition(Math.round(p.x), Math.round(p.y - p.z));
      v.body.setDepth(LAYERS.PROJECTILE * FX_TUNING.depth.perLayer + p.y);
      v.shadow.sync(p.x, p.y, p.z);
    }
    for (const [id, v] of this.active) {
      if (seen.has(id)) continue;
      this.active.delete(id);
      v.body.setVisible(false);
      v.shadow.setVisible(false);
      this.free.push(v);
    }
  }

  _take(p) {
    const T = FX_TUNING.projectile;
    const textured = hasTexture(this.scene, p.sprite);
    let v = this.free.pop();
    if (v && (v.textured !== textured || (textured && v.sprite !== p.sprite))) {
      v.body.destroy(); v.shadow.destroy(); v = null; // different look: rebuild (rare)
    }
    if (!v) {
      const color = p.team === 'player' ? PALETTE.perfect : PALETTE.magic;
      const body = textured
        ? this.scene.add.sprite(0, 0, p.sprite)
        : this.scene.add.rectangle(0, 0, T.size, T.size, hex(color)).setStrokeStyle(1, hex(PALETTE.ink));
      v = { body, shadow: new Shadow(this.scene, T.shadowRadius), sprite: p.sprite, textured };
    }
    v.body.setVisible(true);
    v.shadow.setVisible(true);
    return v;
  }

  destroy() {
    for (const v of [...this.active.values(), ...this.free]) { v.body.destroy(); v.shadow.destroy(); }
    this.active.clear();
    this.free.length = 0;
  }
}
