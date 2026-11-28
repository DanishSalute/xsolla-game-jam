// ViewSystem (lane B): owns the entity views and keeps them in step with game.world (read-only).
// A mob view is created when a mob appears and destroyed when it is removed or replaced.
import { ArenaView } from './arena-view.js';
import { PlayerView } from './player-view.js';
import { MobView } from './mob-view.js';
import { TelegraphView } from './telegraph-view.js';
import { ProjectileViews } from './projectile-view.js';
import { HazardView } from './hazard-view.js';
import { AmbientView } from './ambient-view.js';

export class ViewSystem {
  /** @param {Phaser.Scene} scene @param {import('../../game/game.js').Game} game */
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;
    this.arena = new ArenaView(scene, game.bus);
    this.player = new PlayerView(scene, game.world.player);
    /** @type {MobView|null} */
    this.mob = null;
    this.telegraphs = new TelegraphView(scene);
    this.projectiles = new ProjectileViews(scene);
    this.hazards = new HazardView(scene);
    this.ambient = new AmbientView(scene, game);
    /** Real seconds since boot, drives the slow lock blink. */
    this.clockTime = 0;
  }

  /** @param {number} realDt seconds, unscaled (views keep animating during hitstop) */
  update(realDt) {
    const w = this.game.world;
    this.arena.update(realDt);
    this.ambient.update(realDt);
    this.player.sync(w.player, realDt);

    const m = w.mob && !w.mob.removed ? w.mob : null;
    // Compare the object, not the id: a new World restarts its id counter (skipTo, restart).
    if (this.mob && this.mob.source !== m) {
      this.mob.destroy();
      this.mob = null;
    }
    if (m && !this.mob) this.mob = new MobView(this.scene, m);
    if (m) this.mob.sync(m, realDt);

    this.clockTime += realDt;
    this.telegraphs.sync(w.telegraphs, this.clockTime);
    this.projectiles.sync(w.projectiles);
    this.hazards.sync(w.hazards);
  }

  destroy() {
    this.telegraphs.destroy();
    this.projectiles.destroy();
    this.hazards.destroy();
    this.ambient.destroy();
    this.mob?.destroy();
    this.player.destroy();
    this.arena.destroy();
  }
}
