// Crowd (lane B): a fixed row of figures in the wall strip. No allocation after construction.
// Modes (readable by tests): 'idle' | 'cheer' | 'gasp' | 'silent'.
//   idle   slow bob          cheer  jump + fast bob for cheerTime, then idle
//   gasp   lean back + freeze for gasp.time, then idle        silent  no movement until resume()
import Phaser from 'phaser';
import { WORLD, LAYERS, PALETTE } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

export class Crowd {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    const C = FX_TUNING.crowd;
    const depth = LAYERS.FLOOR * FX_TUNING.depth.perLayer + 3;
    this.mode = 'idle';
    this.t = 0;
    this.modeLeft = 0;
    this.figures = [];
    const span = WORLD.W - C.margin * 2;
    const gateX = WORLD.W / 2;
    for (let i = 0; i < C.count; i++) {
      const x = C.margin + (i + 0.5) * (span / C.count);
      if (Math.abs(x - gateX) < C.gateClear) continue; // keep the doorway clear
      const row = i % 2; // two staggered rows
      const baseY = C.rowY + row * C.jitterY;
      const color = hex(C.colors[i % C.colors.length]);
      const body = scene.add.rectangle(x, baseY, C.size, C.size, color).setStrokeStyle(1, hex(PALETTE.ink)).setDepth(depth + row);
      this.figures.push({ body, baseX: x, baseY, phase: (i * 0.73) % (Math.PI * 2) });
    }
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
    if (this.mode === 'cheer' || this.mode === 'gasp') {
      this.modeLeft -= dt;
      if (this.modeLeft <= 0) this.resume();
    }
    for (const f of this.figures) {
      let dx = 0;
      let dy = 0;
      if (this.mode === 'idle') {
        dy = -Math.abs(Math.sin(this.t * Math.PI * C.idleHz + f.phase)) * C.idleBob;
      } else if (this.mode === 'cheer') {
        dy = -Math.abs(Math.sin(this.t * Math.PI * C.cheerHz + f.phase)) * C.cheerBob;
      } else if (this.mode === 'gasp') {
        dy = C.gasp.lean * 0.5;
        dx = (f.baseX < WORLD.W / 2 ? -1 : 1) * C.gasp.lean * 0.5;
      }
      f.body.setPosition(Math.round(f.baseX + dx), Math.round(f.baseY + dy));
    }
  }

  destroy() { for (const f of this.figures) f.body.destroy(); this.figures.length = 0; }
}
