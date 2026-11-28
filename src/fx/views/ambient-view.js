// Ambient view (lane B, B14): pooled drifting leaves + soft wind streaks over the arena floor.
// One Graphics redrawn per frame from preallocated typed arrays: no per-frame allocations.
// Sits above the floor but below shadows and actors. Frozen while the game is paused.
import Phaser from 'phaser';
import { LAYERS, WORLD } from '../../core/config.js';
import { FX_TUNING } from '../tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);

export class AmbientView {
  /** @param {Phaser.Scene} scene @param {{ flow?: { state: string } }} [game] */
  constructor(scene, game) {
    const T = FX_TUNING.ambient;
    this.game = game;
    this.g = scene.add.graphics().setDepth(LAYERS.DECAL * FX_TUNING.depth.perLayer + T.depthOffset);
    this.colors = T.leafColors.map(hex);
    this.windColor = hex(T.windColor);
    this.time = 0;
    const L = T.leaves, S = T.streaks;
    // Leaves: x, y, speed, size, rot, spin, phase, swayAmp, swayHz, fall, alpha, color index.
    this.lx = new Float32Array(L); this.ly = new Float32Array(L); this.lv = new Float32Array(L);
    this.ls = new Float32Array(L); this.lr = new Float32Array(L); this.lw = new Float32Array(L);
    this.lp = new Float32Array(L); this.la = new Float32Array(L); this.lh = new Float32Array(L);
    this.lf = new Float32Array(L); this.lal = new Float32Array(L); this.lc = new Uint8Array(L);
    // Streaks: x, y, speed, length, alpha.
    this.sx = new Float32Array(S); this.sy = new Float32Array(S); this.sv = new Float32Array(S);
    this.sl = new Float32Array(S); this.sa = new Float32Array(S);
    for (let i = 0; i < L; i++) { this._leaf(i); this.lx[i] = this._arenaX(); }
    for (let i = 0; i < S; i++) { this._streak(i); this.sx[i] = this._arenaX(); }
  }

  _arenaX() { const A = WORLD.ARENA; return A.x + Math.random() * A.w; }

  /** Respawn leaf i just left of the arena (or anywhere on first use). */
  _leaf(i) {
    const T = FX_TUNING.ambient, A = WORLD.ARENA;
    this.lx[i] = A.x - 6;
    this.ly[i] = A.y + Math.random() * A.h;
    this.lv[i] = rnd(T.leafSpeed); this.ls[i] = rnd(T.leafSize);
    this.lr[i] = Math.random() * 6.283; this.lw[i] = rnd(T.leafSpin);
    this.lp[i] = Math.random() * 6.283; this.la[i] = rnd(T.sway); this.lh[i] = rnd(T.swayHz);
    this.lf[i] = rnd(T.fall); this.lal[i] = rnd(T.leafAlpha);
    this.lc[i] = (Math.random() * this.colors.length) | 0;
  }

  _streak(i) {
    const T = FX_TUNING.ambient, A = WORLD.ARENA;
    this.sl[i] = rnd(T.windLen);
    this.sx[i] = A.x - this.sl[i];
    this.sy[i] = A.y + Math.random() * A.h;
    this.sv[i] = rnd(T.windSpeed); this.sa[i] = rnd(T.windAlpha);
  }

  /** @param {number} realDt seconds */
  update(realDt) {
    const g = this.g, T = FX_TUNING.ambient, A = WORLD.ARENA;
    const paused = this.game?.flow?.state === 'paused';
    const dt = paused ? 0 : Math.min(realDt, 0.1);
    this.time += dt;
    const gust = 1 + T.gust.amount * Math.sin(this.time * T.gust.hz * 6.283);
    const right = A.x + A.w + 6, bottom = A.y + A.h;
    g.clear();

    for (let i = 0; i < this.sx.length; i++) {
      this.sx[i] += this.sv[i] * gust * dt;
      if (this.sx[i] > right) this._streak(i);
      const x = this.sx[i], y = this.sy[i], len = this.sl[i];
      // Fade in/out near the arena edges so streaks never pop.
      const edge = Math.min(1, (x - A.x + len) / 40, (right - x) / 40);
      g.lineStyle(1, this.windColor, this.sa[i] * Math.max(0, edge));
      g.lineBetween(Math.round(x), Math.round(y), Math.round(x + len), Math.round(y));
    }

    for (let i = 0; i < this.lx.length; i++) {
      this.lp[i] += this.lh[i] * 6.283 * dt;
      this.lr[i] += this.lw[i] * dt;
      this.lx[i] += this.lv[i] * gust * dt;
      this.ly[i] += (this.lf[i] + Math.sin(this.lp[i]) * this.la[i]) * dt;
      if (this.lx[i] > right || this.ly[i] > bottom || this.ly[i] < A.y - 4) this._leaf(i);
      const x = Math.round(this.lx[i]), y = Math.round(this.ly[i]), s = this.ls[i];
      const c = Math.cos(this.lr[i]) * s, n = Math.sin(this.lr[i]) * s;
      // Pixel-ish leaf: a rotated diamond (two triangles), squashed by a flip with spin.
      const k = 0.55 + 0.45 * Math.abs(Math.sin(this.lp[i]));
      g.fillStyle(this.colors[this.lc[i]], this.lal[i]);
      g.fillTriangle(x + c, y + n, x - n * k, y + c * k, x + n * k, y - c * k);
      g.fillTriangle(x - c, y - n, x - n * k, y + c * k, x + n * k, y - c * k);
    }
  }

  destroy() { this.g.destroy(); }
}
