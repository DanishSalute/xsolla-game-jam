// Camera juice (lane B): shake, zoom punch, full-screen colour pulses. Real time, so it keeps
// moving during hitstop. Phaser 4 camera effects + one overlay rectangle.
import { WORLD } from '../core/config.js';

export class CameraFx {
  /** @param {Phaser.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.cam = scene.cameras.main;
    this.overlay = scene.add.rectangle(0, 0, WORLD.W, WORLD.H, 0xffffff, 1)
      .setOrigin(0).setScrollFactor(0).setDepth(1e7).setAlpha(0);
    this.overlayTween = null;
  }

  /** @param {number} strength 0..1 (0.1 tiny, 0.5 heavy) @param {number} [ms] */
  shake(strength, ms = 180) {
    this.cam.shake(ms, 0.004 + strength * 0.02, true);
  }

  /** Zoom in by `amount` (e.g. 0.12) and ease back. */
  punchZoom(amount, ms = 260) {
    // A plain tween: Phaser 4.2.1's camera zoomTo() throws ("this.ease is not a function") with an ease name.
    this.zoomTween?.stop();
    this.cam.setZoom(1 + amount);
    this.zoomTween = this.scene.tweens.add({ targets: this.cam, zoom: 1, duration: ms, ease: 'Quad.Out' });
  }

  /** Full-screen colour pulse that fades out. @param {number} color 0xRRGGBB */
  pulse(color, alpha = 0.35, ms = 300) {
    this.overlayTween?.stop();
    this.overlay.setFillStyle(color, 1).setAlpha(alpha);
    this.overlayTween = this.scene.tweens.add({ targets: this.overlay, alpha: 0, duration: ms, ease: 'Quad.Out' });
  }
}
