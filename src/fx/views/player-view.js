// Player view (lane B): placeholder quad until assets/sprites/player.png is in the manifest.
import { PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { ActorView } from './actor-view.js';

export class PlayerView extends ActorView {
  /** @param {Phaser.Scene} scene @param {import('../../core/types.js').ActorView} player */
  constructor(scene, player) {
    super(scene, { spriteKey: 'player', color: PALETTE.bone, size: FX_TUNING.placeholder.playerSize, radius: player.radius });
  }
}
