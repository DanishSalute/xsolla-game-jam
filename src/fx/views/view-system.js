// ViewSystem (lane B): owns the entity views and keeps them in step with game.world (read-only).
// A mob view is created when a mob appears and destroyed when it is removed or replaced.
import { ArenaView } from './arena-view.js';
import { PlayerView } from './player-view.js';
import { MobView } from './mob-view.js';
import { TelegraphView } from './telegraph-view.js';
import { ProjectileView, HazardView } from './projectile-view.js';

export class ViewSystem {
  /** @param {Phaser.Scene} scene @param {import('../../game/game.js').Game} game */
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;
    this.arena = new ArenaView(scene);
    this.player = new PlayerView(scene, game.world.player);
    /** @type {MobView|null} */
    this.mob = null;
    this.telegraphs = new TelegraphView(scene);
    this.projectiles = new ProjectileView(scene);
    this.hazards = new HazardView(scene);
  }

  /** @param {number} realDt seconds, unscaled (views keep animating during hitstop) */
  update(realDt) {
    const w = this.game.world;
    this.arena.update(realDt);
    this.player.sync(w.player, realDt);

    const m = w.mob && !w.mob.removed ? w.mob : null;
    if (this.mob && this.mob.entityId !== m?.id) {
      this.mob.destroy();
      this.mob = null;
    }
    if (m && !this.mob) this.mob = new MobView(this.scene, m);
    if (m) this.mob.sync(m, realDt);
    this.telegraphs.sync(w.telegraphs, realDt);
    this.projectiles.sync(w.projectiles, realDt);
    this.hazards.sync(w.hazards, realDt);
  }

  destroy() {
    this.mob?.destroy();
    this.telegraphs.destroy();
    this.projectiles.destroy();
    this.hazards.destroy();
    this.player.destroy();
    this.arena.destroy();
  }
}
