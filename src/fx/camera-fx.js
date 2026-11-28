// Camera FX (lane B): trauma shake (offset = max * trauma^2, hard-capped), punch zoom, flash.
// update(realDt) runs on real time, so effects keep going during hitstop. Readable state for tests:
// trauma, offsetX/Y, zoomPunch, flashes (count of flashes actually fired).
import { FX_TUNING } from './tuning.js';

export class CameraFx {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.cam = scene.cameras.main;
    this.trauma = 0;
    this.time = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.zoomPunch = 0;
    this.zoomLeft = 0;
    this.zoomDur = 0;
    this.zoomAmt = 0;
    this.lastFlashAt = -Infinity;
    this.flashes = 0;
  }

  /** @param {number} trauma 0..1, added to the current trauma */
  shake(trauma) { this.trauma = Math.min(1, this.trauma + Math.max(0, trauma)); }

  /** @param {number} amount extra zoom (0.12 = 12 %), capped @param {number} seconds */
  punchZoom(amount, seconds = 0.15) {
    this.zoomAmt = Math.min(FX_TUNING.camera.zoom.maxPunch, Math.max(this.zoomAmt * (this.zoomLeft > 0 ? 1 : 0), amount));
    this.zoomDur = Math.max(0.01, seconds);
    this.zoomLeft = this.zoomDur;
  }

  /** @param {number} color 0xRRGGBB @param {number} seconds @returns {boolean} false when merged away (max 3 Hz) */
  flash(color = 0xffffff, seconds = 0.12) {
    if (this.time - this.lastFlashAt < FX_TUNING.camera.flash.minGap) return false;
    this.lastFlashAt = this.time;
    this.flashes++;
    this.cam.flash(Math.round(seconds * 1000), (color >> 16) & 255, (color >> 8) & 255, color & 255);
    return true;
  }

  /** @param {number} dt real seconds */
  update(dt) {
    const S = FX_TUNING.camera.shake;
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - S.decay * dt);
    const mag = S.maxOffset * this.trauma * this.trauma;
    // Cheap smooth noise from two sines per axis (no allocation, deterministic).
    this.offsetX = Math.round(mag * (Math.sin(this.time * S.freq) + Math.sin(this.time * S.freq * 1.7 + 1.3)) * 0.5);
    this.offsetY = Math.round(mag * (Math.sin(this.time * S.freq * 1.3 + 2.1) + Math.sin(this.time * S.freq * 0.9 + 0.4)) * 0.5);
    this.cam.setScroll(this.offsetX, this.offsetY);

    if (this.zoomLeft > 0) {
      this.zoomLeft = Math.max(0, this.zoomLeft - dt);
      const k = this.zoomLeft / this.zoomDur;
      this.zoomPunch = this.zoomAmt * k * k;
    } else {
      this.zoomPunch = 0;
      this.zoomAmt = 0;
    }
    this.cam.setZoom(1 + this.zoomPunch);
  }

  reset() {
    this.trauma = 0; this.zoomLeft = 0; this.zoomPunch = 0; this.zoomAmt = 0;
    this.cam.setScroll(0, 0); this.cam.setZoom(1);
  }
}
