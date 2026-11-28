// Post (lane B): screen-wide effects through Phaser 4 camera filters (camera.filters.external).
// vignette(color, strength, s) / desaturate(amount, s) / chroma(amount, s) ease in, hold, ease out in REAL
// seconds and are fully off afterwards. Every method is a silent no-op when filters are unavailable.
// NOTE chroma(): a true RGB channel split needs a custom shader pass that Phaser 4's stock filters do not
// offer; chroma() is therefore a "lens kick" (a short barrel-distortion pulse), not a colour split.
// Filters are created once and reused; an effect at 0 is switched off so the camera does not pay for it.
import Phaser from 'phaser';
import { FX_TUNING } from './tuning.js';

const hex = (css) => Phaser.Display.Color.HexStringToColor(css).color;

/** One timed effect: value eases 0 -> peak (easeIn) -> holds -> eases back to 0 over `total` seconds. */
class Pulse {
  constructor() { this.t = 0; this.total = 0; this.peak = 0; this.value = 0; }

  /** Extend or strengthen; never shortens or weakens a running pulse. */
  fire(peak, seconds) {
    if (this.value > 0 && this.t < this.total) {
      this.peak = Math.max(this.peak, peak);
      this.total = Math.max(this.total, this.t + seconds);
    } else {
      this.t = 0; this.peak = peak; this.total = seconds;
    }
  }

  update(dt) {
    if (this.total <= 0) { this.value = 0; return; }
    this.t += dt;
    if (this.t >= this.total) { this.total = 0; this.peak = 0; this.value = 0; return; }
    const inT = Math.min(FX_TUNING.post.easeIn, this.total * 0.3);
    const k = this.t < inT ? this.t / inT : 1 - (this.t - inT) / (this.total - inT);
    this.value = this.peak * Math.max(0, k) * Math.max(0, k) * (3 - 2 * Math.max(0, k)); // smoothstep, no flicker
  }

  clear() { this.t = 0; this.total = 0; this.peak = 0; this.value = 0; }
}

export class Post {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.cam = scene.cameras.main;
    this.ok = false;
    this.vig = new Pulse();
    this.sat = new Pulse();
    this.chromaPulse = new Pulse();
    this.vigColor = 0x000000;
    this.vigFilter = null;
    this.matFilter = null;
    this.barrelFilter = null;
    try {
      const list = this.cam.filters?.external;
      if (!list || typeof list.addVignette !== 'function' || !scene.sys.game.renderer.gl) return;
      const P = FX_TUNING.post;
      this.vigFilter = list.addVignette(0.5, 0.5, P.vignetteRadius, 0, 0x000000);
      this.matFilter = list.addColorMatrix();
      this.barrelFilter = list.addBarrel(1);
      this.vigFilter.active = false;
      this.matFilter.active = false;
      this.barrelFilter.active = false;
      this.ok = true;
    } catch (err) {
      this.ok = false; // fail soft: no post effects, game still runs
    }
  }

  /** Number of filters currently active (tests: must return to 0 when idle). */
  get activeFilters() {
    return (this.vigFilter?.active ? 1 : 0) + (this.matFilter?.active ? 1 : 0) + (this.barrelFilter?.active ? 1 : 0);
  }

  /** @param {string} color css colour @param {number} strength 0..maxVignette @param {number} seconds */
  vignette(color, strength, seconds) {
    if (!this.ok) return;
    this.vigColor = hex(color); // 0xRRGGBB; applied with Color.setTo (the filter's color is a Phaser Color object)
    this.vig.fire(Math.min(FX_TUNING.post.maxVignette, strength), seconds);
  }

  /** @param {number} amount 0..1 (0.8 = mostly grey) @param {number} seconds */
  desaturate(amount, seconds) {
    if (!this.ok) return;
    this.sat.fire(Math.min(1, amount), seconds);
  }

  /** @param {number} amount 0..1 colour-split strength @param {number} seconds */
  chroma(amount, seconds) {
    if (!this.ok) return;
    this.chromaPulse.fire(Math.min(1, amount), seconds);
  }

  /** @param {number} dt real seconds */
  update(dt) {
    if (!this.ok) return;
    this.vig.update(dt);
    this.sat.update(dt);
    this.chromaPulse.update(dt);

    const v = this.vigFilter;
    const on = this.vig.value > 0.001;
    if (v.active !== on) v.active = on;
    if (on) {
      v.strength = this.vig.value * FX_TUNING.post.vignetteScale; // spec strengths (0.5 = strong) -> this filter's range
      v.color.setTo((this.vigColor >> 16) & 255, (this.vigColor >> 8) & 255, this.vigColor & 255);
    }

    const m = this.matFilter;
    const mOn = this.sat.value > 0.001;
    if (m.active !== mOn) m.active = mOn;
    if (mOn) { m.colorMatrix.reset(); m.colorMatrix.saturate(-this.sat.value, true); }

    const b = this.barrelFilter;
    const bOn = this.chromaPulse.value > 0.001;
    if (b.active !== bOn) b.active = bOn;
    if (bOn) b.amount = 1 + this.chromaPulse.value * FX_TUNING.post.barrel;
  }

  clear() {
    this.vig.clear();
    this.sat.clear();
    this.chromaPulse.clear();
    if (this.ok) { this.vigFilter.active = false; this.matFilter.active = false; this.barrelFilter.active = false; }
  }
}
