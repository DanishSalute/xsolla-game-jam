// Shared base of PlayerView and MobView (lane B). Draws a sprite if its texture exists, otherwise a
// coloured placeholder quad. Reads the actor, never writes it. Body at y - z, shadow at y.
import Phaser from 'phaser';
import { LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';
import { Shadow } from './shadow.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class ActorView {
  /**
   * @param {Phaser.Scene} scene
   * @param {{ spriteKey?: string, color: string, size: number, radius: number }} opts
   */
  constructor(scene, { spriteKey, color, size, radius }) {
    this.scene = scene;
    this.spriteKey = spriteKey;
    this.usesSprite = hasTexture(scene, spriteKey);
    this.shadow = new Shadow(scene, radius);
    this.body = this.usesSprite
      ? scene.add.sprite(0, 0, spriteKey)
      : scene.add.rectangle(0, 0, size, size, hex(color)).setStrokeStyle(1, hex(PALETTE.ink));
    this._fill = hex(color);
    this._flashOn = false;
    this.flashLeft = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.facing = 1;
    this.currentAnim = null;
  }

  /** White-flash the body for `s` seconds (juice hook for lane B task 14). */
  flash(s) { this.flashLeft = s; }

  /** Squash & stretch: set the scale now; it eases back to 1 (juice hook). */
  squash(sx, sy) { this.squashX = sx; this.squashY = sy; }

  /** @param {import('../../core/types.js').ActorView} a @param {number} dt real seconds */
  sync(a, dt) {
    const t = FX_TUNING;
    const x = Math.round(a.x);
    const y = Math.round(a.y);
    this.body.setPosition(x, Math.round(a.y - a.z));
    this.body.setDepth(LAYERS.ACTOR * t.depth.perLayer + a.y);
    this.shadow.sync(a.x, a.y, a.z);

    if (Math.abs(a.facingX) > 0.1) this.facing = a.facingX < 0 ? -1 : 1;
    const k = Math.min(1, t.squashRecover * dt);
    this.squashX += (1 - this.squashX) * k;
    this.squashY += (1 - this.squashY) * k;
    this.body.setScale(this.squashX * (this.usesSprite ? this.facing : 1), this.squashY);

    this.flashLeft = Math.max(0, this.flashLeft - dt);
    this._applyFlash(this.flashLeft > 0);

    const blinking = a.invulnTime > 0 && Math.floor(a.invulnTime * t.blink.hz) % 2 === 0;
    this.body.setAlpha(blinking ? t.blink.low : t.placeholder.alpha);
  }

  /** @param {boolean} on */
  _applyFlash(on) {
    if (on === this._flashOn) return; // only touch the game object when the state changes
    this._flashOn = on;
    if (this.usesSprite) {
      if (on) this.body.setTintMode(Phaser.TintModes.FILL).setTint(0xffffff);
      else this.body.clearTint();
    } else {
      this.body.setFillStyle(on ? 0xffffff : this._fill);
    }
  }

  destroy() {
    this.body.destroy();
    this.shadow.destroy();
  }
}
