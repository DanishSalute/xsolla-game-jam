// Player view (lane B): sprite or the code-drawn 'ph.player' placeholder, plus dodge afterimages
// and a pulsing gold ring when Focus is full (Skill ready).
import Phaser from 'phaser';
import { PALETTE, LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { ActorView } from './actor-view.js';

const GHOSTS = 6;
const GOLD = 0xffe27a;

export class PlayerView extends ActorView {
  /** @param {Phaser.Scene} scene @param {import('../../core/types.js').PlayerView} player */
  constructor(scene, player) {
    super(scene, { spriteKey: 'player', placeholderKey: 'ph.player', color: PALETTE.bone, size: FX_TUNING.placeholder.playerSize, radius: player.radius });
    this.time = 0;
    this.ghostTimer = 0;
    this.ghosts = [];
    if (this.usesSprite) {
      for (let i = 0; i < GHOSTS; i++) {
        this.ghosts.push(scene.add.sprite(0, 0, this.textureKey).setOrigin(0.5, 0.85).setVisible(false)
          .setTintMode(Phaser.TintModes.FILL).setTint(0x7fe3ff));
      }
    }
    this.ghostIndex = 0;
    this.ring = scene.add.graphics();
  }

  /** @param {import('../../core/types.js').PlayerView} p @param {number} dt */
  sync(p, dt) {
    this.time += dt;
    this.rotation = p.state === 'dead' ? Math.PI / 2 : 0;
    this.playAnim(FX_TUNING.anims.player[p.state]);
    this.alphaMul = 1;
    super.sync(p, dt);

    // Afterimages while dodging.
    this.ghostTimer -= dt;
    if (p.dodge.active && this.ghosts.length && this.ghostTimer <= 0) {
      this.ghostTimer = 0.025;
      const g = this.ghosts[this.ghostIndex++ % GHOSTS];
      g.setPosition(this.body.x, this.body.y).setScale(this.body.scaleX, this.body.scaleY)
        .setDepth(this.body.depth - 1).setAlpha(0.6).setVisible(true);
    }
    for (const g of this.ghosts) if (g.visible) { g.alpha -= dt * 3; if (g.alpha <= 0) g.setVisible(false); }

    // Gold ring when the Skill is ready.
    this.ring.clear();
    if (p.focus.isFull && p.state !== 'dead') {
      const a = 0.5 + 0.5 * Math.sin(this.time * 10);
      this.ring.lineStyle(1.5, GOLD, a).strokeCircle(Math.round(p.x), Math.round(p.y - p.z - 4), p.radius + 6);
      this.ring.setDepth(LAYERS.ACTOR * FX_TUNING.depth.perLayer + p.y + 1);
    }
  }

  destroy() {
    for (const g of this.ghosts) g.destroy();
    this.ring.destroy();
    super.destroy();
  }
}
