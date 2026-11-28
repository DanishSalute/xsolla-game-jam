// Mob view (lane B): real sprite, else the code-drawn 'ph.mob.<id>' placeholder, else a quad.
// Shows the AI state: red blink when the aim locks, wobble when staggered, lying down when down,
// fading when dead.
import { FX_TUNING } from '../tuning.js';
import { hasTexture } from '../assets.js';
import { ActorView } from './actor-view.js';

const RED = 0xff4646;

export class MobView extends ActorView {
  /** @param {Phaser.Scene} scene @param {import('../../core/types.js').MobView} mob */
  constructor(scene, mob) {
    const ph = hasTexture(scene, `ph.mob.${mob.mobId}`) ? `ph.mob.${mob.mobId}` : 'ph.mob.default';
    super(scene, { spriteKey: mob.sprite, placeholderKey: ph, color: mob.color, size: FX_TUNING.placeholder.mobSize, radius: mob.radius });
    /** Entity id of the mob this view draws (Mob.mobId is the type, e.g. 'slime'). */
    this.entityId = mob.id;
    this.time = 0;
  }

  /** @param {import('../../core/types.js').MobView} m @param {number} dt */
  sync(m, dt) {
    this.time += dt;
    const s = m.aiState;
    this.warnColor = s === 'locked' && Math.floor(this.time * 20) % 2 === 0 ? RED : null;
    if (s === 'stagger') this.rotation = Math.sin(this.time * 24) * 0.18;
    else if (s === 'down') this.rotation = Math.min(Math.PI / 2, m.stateTime * 8) * -this.facing;
    else this.rotation = 0;
    this.alphaMul = s === 'dead' ? Math.max(0, 1 - m.stateTime / 0.8) : s === 'blink' ? 0.35 + 0.35 * Math.sin(this.time * 40) : 1;
    super.sync(m, dt);
  }
}
