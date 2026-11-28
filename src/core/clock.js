// Time scale for the simulation: hitstop (freeze) and slow-mo.
// Lane B calls hitstop()/slowmo() from fx/juice.js; gameplay only reads simDt.
// Both timers count down in REAL seconds, so a 0.4 s slow-mo lasts 0.4 s on the wall clock.

export class Clock {
  constructor() {
    this.reset();
  }

  reset() {
    /** Real seconds since the last frame. */
    this.realDt = 0;
    /** Scaled seconds for this frame (0 during hitstop). */
    this.simDt = 0;
    /** Total scaled seconds since reset. */
    this.simTime = 0;
    /** Current multiplier: 0 (hitstop), slow-mo scale, or 1. */
    this.scale = 1;
    this.hitstopLeft = 0;
    this.slowmoLeft = 0;
    this.slowmoScale = 1;
  }

  /** @param {number} realDt real seconds since last frame @returns {number} simDt */
  tick(realDt) {
    this.realDt = realDt;
    let scale = 1;
    if (this.slowmoLeft > 0) {
      scale = this.slowmoScale;
      this.slowmoLeft = Math.max(0, this.slowmoLeft - realDt);
      if (this.slowmoLeft === 0) this.slowmoScale = 1;
    }
    if (this.hitstopLeft > 0) {
      scale = 0;
      this.hitstopLeft = Math.max(0, this.hitstopLeft - realDt);
    }
    this.scale = scale;
    this.simDt = realDt * scale;
    this.simTime += this.simDt;
    return this.simDt;
  }

  /** Freeze the simulation. Keeps the longer of the current and the new hitstop.
   *  @param {number} seconds real seconds */
  hitstop(seconds) {
    this.hitstopLeft = Math.max(this.hitstopLeft, seconds);
  }

  /** Slow the simulation. Keeps the stronger (lower) scale and the longer duration.
   *  @param {number} scale e.g. 0.2 @param {number} seconds real seconds */
  slowmo(scale, seconds) {
    if (this.slowmoLeft <= 0 || scale < this.slowmoScale) this.slowmoScale = scale;
    this.slowmoLeft = Math.max(this.slowmoLeft, seconds);
  }

  /** Cancel hitstop and slow-mo (new run, pause screen). */
  clearEffects() {
    this.hitstopLeft = 0;
    this.slowmoLeft = 0;
    this.slowmoScale = 1;
    this.scale = 1;
  }
}
