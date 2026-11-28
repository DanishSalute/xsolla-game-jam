// Knockback velocity that decays. Normal movement is applied by the owner's state, not here.

export class Body {
  /** @param {number} drag per-second retention factor, e.g. 0.002 (keeps 0.2% after 1 s) */
  constructor(drag) {
    this.vx = 0;
    this.vy = 0;
    this.drag = drag;
  }

  /** @param {number} dirX @param {number} dirY unit vector @param {number} speed px/s */
  push(dirX, dirY, speed) {
    this.vx += dirX * speed;
    this.vy += dirY * speed;
  }

  stop() {
    this.vx = 0;
    this.vy = 0;
  }

  /** @param {number} step @param {{x: number, y: number}} actor */
  update(step, actor) {
    if (this.vx === 0 && this.vy === 0) return;
    actor.x += this.vx * step;
    actor.y += this.vy * step;
    const k = Math.pow(this.drag, step);
    this.vx *= k;
    this.vy *= k;
    if (Math.abs(this.vx) < 1 && Math.abs(this.vy) < 1) this.stop();
  }
}
