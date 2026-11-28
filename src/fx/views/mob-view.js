// Mob view (lane B): real sprite, else the code-drawn 'ph.mob.<id>' placeholder, else a quad.
// Shows the AI state: red blink when the aim locks (capped at FX_TUNING.telegraph.lockBlinkHz,
// see DECISIONS.md), wobble when staggered, lying down when down, fading when dead, shimmer on blink.
import Phaser from 'phaser';
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';
import { ActorView } from './actor-view.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class MobView extends ActorView {
  /** @param {Phaser.Scene} scene @param {import('../../core/types.js').MobView} mob */
  constructor(scene, mob) {
    const ph = hasTexture(scene, `ph.mob.${mob.mobId}`) ? `ph.mob.${mob.mobId}` : 'ph.mob.default';
    super(scene, { spriteKey: mob.sprite, placeholderKey: ph, color: mob.color, size: FX_TUNING.placeholder.mobSize, radius: mob.radius });
    this.mobId = mob.id;
    /** The simulation mob this view mirrors (identity check in ViewSystem). */
    this.source = mob;
    this.time = 0;
    this.lockColor = hex(FX_TUNING.telegraph.lockColor);
  }

  /** @param {import('../../core/types.js').MobView} m @param {number} dt */
  sync(m, dt) {
    this.time += dt;
    const s = m.aiState;
    const blinkOn = Math.floor(this.time * FX_TUNING.telegraph.lockBlinkHz * 2) % 2 === 0;
    this.warnColor = s === 'locked' && blinkOn ? this.lockColor : null;
    if (s === 'stagger') this.rotation = Math.sin(this.time * 24) * 0.18;
    else if (s === 'down') this.rotation = Math.min(Math.PI / 2, m.stateTime * 8) * -this.facing;
    else this.rotation = 0;
    this.alphaMul = s === 'dead' ? Math.max(0, 1 - m.stateTime / 0.8) : s === 'blink' ? 0.35 + 0.3 * Math.sin(this.time * 12) : 1;
    super.sync(m, dt);
  }
}
