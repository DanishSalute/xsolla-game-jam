// Shared base for Player and Mob: position, facing, health, knockback, i-frames, state timer.
// One level of inheritance only (docs/architecture/README.md §1).
import { Health } from './health.js';
import { Body } from './body.js';

export class Actor {
  /**
   * @param {{ id: number, kind: 'player'|'mob', x: number, y: number, radius: number, hp: number, drag?: number }} opts
   */
  constructor({ id, kind, x, y, radius, hp, drag = 0.002 }) {
    this.id = id;
    this.kind = kind;
    this.x = x;
    this.y = y;
    /** Height above the floor (jump arcs, hover). The shadow stays at y. */
    this.z = 0;
    this.radius = radius;
    this.facingX = 1;
    this.facingY = 0;
    this.health = new Health(hp);
    this.body = new Body(drag);
    /** Seconds of invulnerability left. */
    this.invulnTime = 0;
    this.state = 'idle';
    this.stateTime = 0;
  }

  get isInvulnerable() {
    return this.invulnTime > 0;
  }

  /** @param {string} name @returns {boolean} true if the state changed */
  setState(name) {
    if (this.state === name) return false;
    this.state = name;
    this.stateTime = 0;
    return true;
  }

  /** @param {number} dx @param {number} dy any length; zero keeps the old facing */
  face(dx, dy) {
    const l = Math.hypot(dx, dy);
    if (l === 0) return;
    this.facingX = dx / l;
    this.facingY = dy / l;
  }

  /** Ticks timers and knockback. Subclasses call super.update first. @param {number} step */
  update(step) {
    this.stateTime += step;
    if (this.invulnTime > 0) this.invulnTime = Math.max(0, this.invulnTime - step);
    this.body.update(step, this);
  }
}
