// Player HP tag (lane B): a small HP bar + "HP n" above the player sprite, shown for a moment after a hit.
// Hit feedback lives on the sprite, not the whole screen (no full-screen flashes on hurt; photosensitivity).
import { FX_TUNING } from './tuning.js';
import { LAYERS } from '../core/config.js';

export class PlayerHpTag {
  /** @param {Phaser.Scene} scene @param {import('../game/game.js').Game} game */
  constructor(scene, game) {
    const T = FX_TUNING.hpTag;
    this.scene = scene;
    this.game = game;
    this.left = 0;
    this.ratio = 1;
    this.shown = 1; // eased bar fill: drains from the old value to the new one
    const depth = LAYERS.TEXT * FX_TUNING.depth.perLayer - 1;
    this.g = scene.add.graphics().setDepth(depth).setVisible(false);
    this.text = scene.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: `${T.fontSize}px`, color: T.textColor })
      .setOrigin(0.5, 1).setDepth(depth).setVisible(false);
    this.text.setStroke('#000000', 2);
    this._onUpdate = (_time, delta) => this.update(delta / 1000);
    scene.events.on(SCENE_UPDATE, this._onUpdate);
  }

  /** Show the tag after a hit. @param {number} hp @param {number} maxHp */
  show(hp, maxHp) {
    this.shown = this.left > 0 ? this.shown : this.ratio; // start the drain from the last known value
    this.ratio = maxHp > 0 ? Math.max(0, hp / maxHp) : 0;
    this.left = FX_TUNING.hpTag.time;
    this.text.setText(`HP ${Math.max(0, Math.ceil(hp))}`);
  }

  /** @param {number} dt real seconds */
  update(dt) {
    const T = FX_TUNING.hpTag;
    const p = this.game.world?.player;
    if (this.left <= 0 || !p) { this.g.setVisible(false); this.text.setVisible(false); return; }
    this.left -= dt;
    this.shown += (this.ratio - this.shown) * Math.min(1, T.drain * dt);
    const alpha = Math.min(1, this.left / T.fade);
    const x = Math.round(p.x - T.w / 2);
    const y = Math.round(p.y - (p.z ?? 0) - T.offsetY);
    const g = this.g;
    g.clear().setVisible(true).setAlpha(alpha);
    g.fillStyle(0x000000, 0.75).fillRect(x - 1, y - 1, T.w + 2, T.h + 2);
    g.fillStyle(hex(T.lossColor), 1).fillRect(x, y, Math.round(T.w * this.shown), T.h);
    g.fillStyle(hex(this.ratio > T.lowFrac ? T.color : T.lowColor), 1).fillRect(x, y, Math.round(T.w * this.ratio), T.h);
    this.text.setVisible(true).setAlpha(alpha).setPosition(x + T.w / 2, y - 1);
  }

  destroy() {
    this.scene.events.off(SCENE_UPDATE, this._onUpdate);
    this.g.destroy();
    this.text.destroy();
  }
}

/** Phaser scene event (not a bus event). */
const SCENE_UPDATE = 'update';
const hex = (css) => parseInt(css.slice(1), 16);
