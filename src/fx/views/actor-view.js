// Shared base of PlayerView and MobView (lane B). Body texture, in order of preference:
// the real sprite (manifest), the code-drawn placeholder ('ph.*', see assets.js), else a coloured quad.
// Reads the actor, never writes it. Body at y - z, shadow at y.
import Phaser from 'phaser';
import { LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';
import { Shadow } from './shadow.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class ActorView {
  /**
   * @param {Phaser.Scene} scene
   * @param {{ spriteKey?: string, placeholderKey?: string, color: string, size: number, radius: number }} opts
   */
  constructor(scene, { spriteKey, placeholderKey, color, size, radius }) {
    this.scene = scene;
    this.spriteKey = spriteKey;
    const key = hasTexture(scene, spriteKey) ? spriteKey : hasTexture(scene, placeholderKey) ? placeholderKey : null;
    this.textureKey = key;
    this.usesSprite = Boolean(key);
    this.shadow = new Shadow(scene, radius);
    this.body = key
      ? scene.add.sprite(0, 0, key).setOrigin(0.5, 0.85)
      : scene.add.rectangle(0, 0, size, size, hex(color)).setStrokeStyle(1, hex(PALETTE.ink));
    this._fill = hex(color);
    this._tintState = '';
    this.flashLeft = 0;
    this.flashColor = 0xffffff;
    this.squashX = 1;
    this.squashY = 1;
    this.holdLeft = 0;
    /** Persistent glow colour (phase 2, rise), or null. Flash and warn colours win over it. */
    this.glow = null;
    this.facing = 1;
    /** Animation names known for this sprite (cached once; null when the body is not an animated sprite). */
    this.activeKey = key === spriteKey ? spriteKey : null; // sprite key whose anims play (changes on a phase swap)
    this.anims = this.activeKey ? this._knownAnims(this.activeKey) : null;
    this.animName = null;
    /** Set by subclasses each sync: null, or a FILL colour for warnings (e.g. locked telegraph). */
    this.warnColor = null;
    /** Extra rotation (stagger wobble, lying down). */
    this.rotation = 0;
    this.alphaMul = 1;
  }

  /** Names of the manifest animations that exist for this sprite key, looked up once. @returns {Set<string>|null} */
  _knownAnims(key) {
    const prefix = `${key}:`;
    const set = new Set();
    for (const k of this.scene.anims.anims.keys()) if (k.startsWith(prefix)) set.add(k.slice(prefix.length));
    return set.size ? set : null;
  }

  /**
   * Play the first existing animation in `names` (ordered fallbacks). No-op for placeholder / quad bodies and
   * when nothing in the list exists (the static frame stays). Never restarts the animation already playing.
   * @param {string[]} names
   */
  playAnim(names) {
    if (!this.anims || !names) return;
    for (const n of names) {
      if (!this.anims.has(n)) continue;
      if (n !== this.animName) { this.animName = n; this.body.play(`${this.activeKey}:${n}`); }
      return;
    }
  }

  /**
   * Move to another sprite sheet (phase-2 art). Its own animations take over; a sheet without any keeps the
   * static texture. Resets the animation so the next playAnim() starts on the new sheet.
   * @param {string} key
   */
  swapSheet(key) {
    this.activeKey = key;
    this.anims = this._knownAnims(key);
    this.animName = null;
    this.body.stop();
    this.body.setTexture(key);
  }

  /** Flash the body (white by default) for `s` real seconds. */
  flash(s, color = 0xffffff) { this.flashLeft = s; this.flashColor = color; }

  /** Squash & stretch: set the scale now; it eases back to 1, or holds for `hold` seconds (Infinity = until release()). */
  squash(sx, sy, hold = 0) { this.squashX = sx; this.squashY = sy; this.holdLeft = hold; }

  /** End a held squash; it eases back to 1. */
  release() { this.holdLeft = 0; }

  /** Persistent colour glow for the rest of this view's life; null clears it. @param {number|null} color 0xRRGGBB */
  setGlow(color) { this.glow = color; }

  /** @param {import('../../core/types.js').ActorView} a @param {number} dt real seconds */
  sync(a, dt) {
    const t = FX_TUNING;
    this.body.setPosition(Math.round(a.x), Math.round(a.y - a.z));
    this.body.setDepth(LAYERS.ACTOR * t.depth.perLayer + a.y);
    this.shadow.sync(a.x, a.y, a.z);

    if (Math.abs(a.facingX) > 0.1) this.facing = a.facingX < 0 ? -1 : 1;
    if (this.holdLeft > 0) this.holdLeft -= dt; // held: keep the squash set by squash()
    else {
      const k = Math.min(1, t.squashRecover * dt);
      this.squashX += (1 - this.squashX) * k;
      this.squashY += (1 - this.squashY) * k;
    }
    this.body.setScale(this.squashX * (this.usesSprite ? this.facing : 1), this.squashY);
    this.body.setRotation(this.rotation);

    this.flashLeft = Math.max(0, this.flashLeft - dt);
    this._applyTint();

    const blinking = a.invulnTime > 0 && a.state !== 'dodge' && Math.floor(a.invulnTime * t.blink.hz) % 2 === 0;
    this.body.setAlpha((blinking ? t.blink.low : t.placeholder.alpha) * this.alphaMul);
  }

  _applyTint() {
    const state = this.flashLeft > 0 ? `f${this.flashColor}` : this.warnColor !== null ? `w${this.warnColor}` : this.glow !== null ? `g${this.glow}` : '';
    if (state === this._tintState) return; // only touch the game object when it changes
    this._tintState = state;
    const color = this.flashLeft > 0 ? this.flashColor : this.warnColor !== null ? this.warnColor : this.glow;
    const glowOnly = this.flashLeft <= 0 && this.warnColor === null && this.glow !== null;
    if (this.usesSprite) {
      if (!state) this.body.clearTint();
      else if (glowOnly) this.body.setTintMode(Phaser.TintModes.MULTIPLY).setTint(color);
      else this.body.setTintMode(Phaser.TintModes.FILL).setTint(color);
    } else {
      this.body.setFillStyle(state ? color : this._fill);
    }
  }

  destroy() {
    this.body.destroy();
    this.shadow.destroy();
  }
}
