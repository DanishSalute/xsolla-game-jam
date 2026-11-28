// Glitch transition (lane B): for ~0.8 s the picture tears into shifted horizontal slices and coloured
// blocks, the map is swapped at the midpoint (when it is most scrambled), then it settles again.
// It copies the Phaser canvas right after each render (postrender) into a transparent overlay image,
// so the slices really are pieces of the live game. Cosmetic only: uses Math.random, never touches game state.
// Respects prefers-reduced-motion (swaps at once, no effect). Steps at ~14 Hz and has no full-screen flash.
import Phaser from 'phaser';
import { WORLD, LAYERS } from '../core/config.js';
import { FX_TUNING } from './tuning.js';

const KEY = 'fx.glitch';
const BLOCKS = ['#ff2bd6', '#00e5ff', '#b6ff3b', '#2a1a4a', '#0b0b12'];

export class Glitch {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.canvas = document.createElement('canvas');
    this.canvas.width = WORLD.W;
    this.canvas.height = WORLD.H;
    this.ctx = this.canvas.getContext('2d');
    this.tex = scene.textures.addCanvas(KEY, this.canvas);
    this.img = scene.add.image(0, 0, KEY).setOrigin(0).setDepth(LAYERS.TEXT * FX_TUNING.depth.perLayer + 9000).setVisible(false);
    this.active = false;
    this.t = 0;
    this.stepLeft = 0;
    this.dirty = false;
    this.k = 0;
    this.swapped = false;
    this.onSwap = null;
    this._post = () => this._capture();
    scene.game.events.on(Phaser.Core.Events.POST_RENDER, this._post);
  }

  /** Run the glitch; `onSwap` is called once at the midpoint (or at once when motion is reduced). */
  start(onSwap) {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { onSwap(); return; }
    if (this.active) { this.onSwap = onSwap; return; } // already running: the new swap replaces the pending one
    this.active = true;
    this.t = 0;
    this.stepLeft = 0;
    this.swapped = false;
    this.onSwap = onSwap;
  }

  /** @param {number} dt real seconds */
  update(dt) {
    if (!this.active) return;
    const G = FX_TUNING.glitch;
    this.t += dt;
    if (!this.swapped && this.t >= G.time / 2) { this.swapped = true; this.onSwap?.(); }
    if (this.t >= G.time) {
      this.active = false;
      this.img.setVisible(false);
      this.ctx.clearRect(0, 0, WORLD.W, WORLD.H);
      return;
    }
    this.k = Math.sin((Math.PI * this.t) / G.time);
    this.stepLeft -= dt;
    if (this.stepLeft <= 0) { this.stepLeft = G.step; this.dirty = true; }
  }

  /** Called after Phaser has rendered a frame: the canvas still holds it, so copy slices of it now. */
  _capture() {
    if (!this.active || !this.dirty) return;
    this.dirty = false;
    const G = FX_TUNING.glitch;
    const { ctx, k } = this;
    const W = WORLD.W, H = WORLD.H;
    const src = this.scene.game.canvas;
    const sy = src.height / H;
    ctx.clearRect(0, 0, W, H);
    const slices = 3 + Math.round(k * G.slices);
    for (let i = 0; i < slices; i++) {
      const y = Math.floor(Math.random() * H);
      const h = 2 + Math.floor(Math.random() * (6 + 16 * k));
      const dx = Math.round((Math.random() - 0.5) * 2 * G.maxShift * k);
      ctx.drawImage(src, 0, y * sy, src.width, h * sy, dx, y, W, h);
      if (dx > 0) ctx.drawImage(src, 0, y * sy, src.width, h * sy, dx - W, y, W, h);
      else if (dx < 0) ctx.drawImage(src, 0, y * sy, src.width, h * sy, dx + W, y, W, h);
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,43,214,0.35)' : 'rgba(0,229,255,0.35)'; // colour fringe
      ctx.fillRect(0, y, W, 1);
    }
    const blocks = Math.round(k * G.blocks);
    for (let i = 0; i < blocks; i++) {
      ctx.fillStyle = BLOCKS[Math.floor(Math.random() * BLOCKS.length)];
      ctx.globalAlpha = 0.55 + Math.random() * 0.35;
      ctx.fillRect(Math.floor(Math.random() * W), Math.floor(Math.random() * H), 4 + Math.floor(Math.random() * 28), 2 + Math.floor(Math.random() * 7));
    }
    ctx.globalAlpha = 1;
    this.tex.refresh();
    this.img.setVisible(true);
  }

  destroy() {
    this.scene.game.events.off(Phaser.Core.Events.POST_RENDER, this._post);
    this.img.destroy();
  }
}
