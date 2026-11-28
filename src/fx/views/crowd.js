// Crowd (lane B): two staggered rows of village spectators standing at the pit wall. No allocation after construction.
// Modes (readable by tests): 'idle' | 'cheer' | 'gasp' | 'silent'.
//   idle   slow bob, now and then someone waves     cheer  jump with both arms up (frames flip) for cheerTime, then idle
//   gasp   lean back, hands to cheeks for gasp.time, then idle      silent  still, arms down until resume()
// Art: crowd-art.js (code-drawn sprites, 5 pose frames per character).
import { WORLD, LAYERS } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';
import { ensureSpectators, VARIANT_COUNT } from './crowd-art.js';

// Spread the eight characters so neighbours differ.
const ORDER = [0, 4, 2, 6, 1, 5, 3, 7];

export class Crowd {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const C = FX_TUNING.crowd;
    const depth = LAYERS.FLOOR * FX_TUNING.depth.perLayer + 3;
    const keys = ensureSpectators(scene);
    this.mode = 'idle';
    this.t = 0;
    this.modeLeft = 0;
    this.figures = [];
    this.visible = true;
    if (scene.textures.exists(FX_TUNING.pitArt.key)) { this.seatAround(scene, keys, depth); return; }
    const span = WORLD.W - C.margin * 2;
    const gateX = WORLD.W / 2;
    for (let i = 0; i < C.count; i++) {
      const x = C.margin + (i + 0.5) * (span / C.count);
      if (Math.abs(x - gateX) < C.gateClear) continue; // keep the doorway clear
      const row = i % 2; // two staggered rows: row 1 stands in front
      const baseY = C.rowY + row * C.jitterY;
      const key = keys[ORDER[(i + Math.floor(i / 2)) % VARIANT_COUNT]];
      const body = scene.add.image(x, baseY, key, 'idle').setOrigin(0.5, 1).setDepth(depth + row).setFlipX(i % 3 === 0);
      this.figures.push({ body, baseX: x, baseY, phase: (i * 0.73) % (Math.PI * 2), waver: i % 4 === 0, pose: 'idle' });
    }
  }

  /** Fill the stands of the pit art all around the floor (FX_TUNING.crowd.seats). Lower seats draw in front. */
  seatAround(scene, keys, depth) {
    let i = 0;
    for (const [x0, x1, y, n] of FX_TUNING.crowd.seats) {
      for (let k = 0; k < n; k++, i++) {
        const x = n > 1 ? x0 + ((x1 - x0) * k) / (n - 1) : x0;
        const key = keys[ORDER[(i + Math.floor(i / 2)) % VARIANT_COUNT]];
        const body = scene.add.image(Math.round(x), y, key, 'idle').setOrigin(0.5, 1)
          .setDepth(depth + y / WORLD.H).setFlipX(x > WORLD.W / 2);
        this.figures.push({ body, baseX: Math.round(x), baseY: y, phase: (i * 0.73) % (Math.PI * 2), waver: i % 4 === 0, pose: 'idle' });
      }
    }
  }

  /** Hide the whole crowd (maps without stands, e.g. the meadow). Hidden crowds don't animate. */
  setVisible(on) {
    this.visible = on;
    for (const f of this.figures) f.body.setVisible(on);
  }

  cheer() { this.mode = 'cheer'; this.modeLeft = FX_TUNING.crowd.cheerTime; }

  gasp() { if (this.mode !== 'silent') { this.mode = 'gasp'; this.modeLeft = FX_TUNING.crowd.gasp.time; } }

  silence() { this.mode = 'silent'; this.modeLeft = 0; }

  /** Back to idle (rise, new run). */
  resume() { this.mode = 'idle'; this.modeLeft = 0; }

  /** @param {number} dt real seconds */
  update(dt) {
    const C = FX_TUNING.crowd;
    this.t += dt;
    if (!this.visible) return;
    if (this.mode === 'cheer' || this.mode === 'gasp') {
      this.modeLeft -= dt;
      if (this.modeLeft <= 0) this.resume();
    }
    for (const f of this.figures) {
      let dx = 0;
      let dy = 0;
      let pose = 'idle';
      if (this.mode === 'idle') {
        dy = -Math.abs(Math.sin(this.t * Math.PI * C.idleHz + f.phase)) * C.idleBob;
        if (f.waver && (this.t / C.waveEvery + f.phase) % 1 < C.waveFrac) pose = 'idle2';
      } else if (this.mode === 'cheer') {
        dy = -Math.abs(Math.sin(this.t * Math.PI * C.cheerHz + f.phase)) * C.cheerBob;
        pose = Math.floor(this.t * C.cheerFlipHz + f.phase) % 2 ? 'cheer2' : 'cheer';
      } else if (this.mode === 'gasp') {
        dy = C.gasp.lean * 0.5;
        dx = (f.baseX < WORLD.W / 2 ? -1 : 1) * C.gasp.lean * 0.5;
        pose = 'gasp';
      }
      if (f.pose !== pose) { f.pose = pose; f.body.setFrame(pose); }
      f.body.setPosition(Math.round(f.baseX + dx), Math.round(f.baseY + dy));
    }
  }

  destroy() { for (const f of this.figures) f.body.destroy(); this.figures.length = 0; }
}
