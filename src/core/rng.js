// Seeded random numbers (Mulberry32). Gameplay uses this, never Math.random(),
// so a run can be replayed from the seed shown on the end screen.

export class Rng {
  /** @param {number} [seed] 32-bit integer; defaults to a time-based seed */
  constructor(seed = (Date.now() ^ 0x9e3779b9) >>> 0) {
    this.seed = seed >>> 0;
    this.state = this.seed;
  }

  /** @returns {number} float in [0, 1) */
  next() {
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** @returns {number} float in [min, max) */
  range(min, max) {
    return min + (max - min) * this.next();
  }

  /** @returns {number} integer in [min, maxIncl] */
  int(min, maxIncl) {
    return min + Math.floor(this.next() * (maxIncl - min + 1));
  }

  /** @template T @param {T[]} arr @returns {T} */
  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }

  /** Pick by weight. Items without the key count as weight 1.
   *  @template T @param {T[]} items @param {string} [key] @returns {T|undefined} */
  weighted(items, key = 'weight') {
    let total = 0;
    for (const it of items) total += it[key] ?? 1;
    let r = this.next() * total;
    for (const it of items) {
      r -= it[key] ?? 1;
      if (r < 0) return it;
    }
    return items[items.length - 1];
  }

  /** Restart the sequence from the seed. */
  reset() {
    this.state = this.seed;
  }
}
