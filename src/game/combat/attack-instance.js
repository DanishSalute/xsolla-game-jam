// One live hitbox. Created by world.spawnAttack(); checked by the resolver each step.
// Each instance hits each target at most once (hitIds).

export class AttackInstance {
  /**
   * @param {number} id
   * @param {{ ownerId: number, team: 'player'|'mob', kind: import('../../core/types.js').AttackKind,
   *           shape: import('../../core/types.js').Shape, damage: number, knockback: number, big?: boolean,
   *           duration: number, delay?: number, stagger?: number, clearsProjectiles?: boolean,
   *           fromX?: number, fromY?: number, attackId?: string }} spec
   * @param {number} now simulation time
   */
  constructor(id, spec, now) {
    this.id = id;
    this.ownerId = spec.ownerId;
    this.team = spec.team;
    this.kind = spec.kind;
    this.attackId = spec.attackId ?? spec.kind;
    /** Patterns may move the shape each step (e.g. a lunge follows its mob). */
    this.shape = spec.shape;
    this.damage = spec.damage;
    this.knockback = spec.knockback;
    this.big = Boolean(spec.big);
    this.stagger = spec.stagger ?? 0;
    this.clearsProjectiles = Boolean(spec.clearsProjectiles);
    /** Knockback source; defaults to the shape centre. */
    this.fromX = spec.fromX;
    this.fromY = spec.fromY;
    this.activeFrom = now + (spec.delay ?? 0);
    this.activeTo = this.activeFrom + spec.duration;
    /** @type {Set<number>} actor ids already resolved against this instance */
    this.hitIds = new Set();
    /** Set by the resolver after the first step it was active. */
    this.checked = false;
    /** Skill: projectiles already cleared. */
    this.cleared = false;
  }

  /** Active from `activeFrom` until `activeTo`. An instant attack (shorter than one step)
   *  stays active until the resolver has checked it once (`checked`), so it can't fall
   *  between two fixed steps. @param {number} now */
  isActive(now) {
    return now >= this.activeFrom && (now < this.activeTo || !this.checked);
  }

  /** @param {number} now */
  isExpired(now) {
    return now >= this.activeTo && this.checked;
  }
}
