// Mob view (lane B): sprite from the mob def's key, else a quad in the def's colour.
import { FX_TUNING } from '../tuning.js';
import { ActorView } from './actor-view.js';

export class MobView extends ActorView {
  /** @param {Phaser.Scene} scene @param {import('../../game/mobs/mob.js').Mob} mob */
  constructor(scene, mob) {
    super(scene, { spriteKey: mob.sprite, color: mob.color, size: FX_TUNING.placeholder.mobSize, radius: mob.radius });
    this.mobId = mob.id;
    /** The simulation mob this view mirrors (identity check in ViewSystem). */
    this.source = mob;
  }
}
