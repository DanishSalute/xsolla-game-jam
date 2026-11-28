// Health only counts. Invulnerability, knockback and events belong to the actor and the resolver.

export class Health {
  /** @param {number} max */
  constructor(max) {
    this._max = max;
    this._current = max;
  }

  get current() { return this._current; }
  get max() { return this._max; }
  get ratio() { return this._max > 0 ? this._current / this._max : 0; }
  get isDead() { return this._current <= 0; }

  /** @param {number} amount @returns {{ applied: number, killed: boolean }} */
  damage(amount) {
    if (this.isDead || amount <= 0) return { applied: 0, killed: false };
    const applied = Math.min(amount, this._current);
    this._current -= applied;
    return { applied, killed: this._current <= 0 };
  }

  /** @param {number} amount @returns {number} applied */
  heal(amount) {
    if (this.isDead || amount <= 0) return 0;
    const applied = Math.min(amount, this._max - this._current);
    this._current += applied;
    return applied;
  }

  /** Revive or rescale. @param {number} max @param {boolean} [refill] */
  setMax(max, refill = true) {
    this._max = max;
    this._current = refill ? max : Math.min(this._current, max);
  }

  /** Set current HP directly (zombie Rise Again). @param {number} value */
  setCurrent(value) {
    this._current = Math.max(0, Math.min(this._max, value));
  }

  reset() {
    this._current = this._max;
  }
}
