// Sound effects (lane C): decoded CC0 samples from assets/audio/sfx/*.ogg (credits: docs/credits.md).
// play() takes one name or a pool; a pool picks at random without repeating the last one, and rate [lo, hi]
// randomises the pitch, so repeated actions never sound identical. Goes through AudioPlayer's master gain
// (M mutes). play() returns false when the sample isn't loaded yet, so callers can fall back to a beep.
import { EVENTS } from '../core/events.js';

const NAMES = [
  'slash1', 'slash2', 'slash3', 'hit3', 'hit4', 'hit5', 'hit6', 'hit7', 'hit8', 'clash10', 'clash2', 'clash3', 'clash4', 'clash5',
  'magic7', 'step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8', 'hurt2', 'hurt3', 'hurt4', 'hurt5',
  'slime1', 'slime10', 'slime2', 'slime3', 'slime4', 'slime5', 'slime6', 'slime7', 'bubble', 'zombie-moan', 'witch-laugh',
  'crowd-loop', 'crowd-ooh', 'crowd-cheer', 'crowd-applause', 'victory', 'ui-click', 'dialogue', 'witch-charge',
];
const EXT = { 'witch-charge': 'mp3' }; // everything else is .ogg

export const POOLS = {
  slash: ['slash1', 'slash2', 'slash3'],
  hit: ['hit3', 'hit4', 'hit5', 'hit6', 'hit7', 'hit8'],
  clash: ['clash10', 'clash2', 'clash3', 'clash4', 'clash5'],
  step: ['step1', 'step4', 'step2', 'step5', 'step3', 'step6', 'step7', 'step8'], // left/right sand, then stone
  hurt: ['hurt2', 'hurt3', 'hurt4', 'hurt5'],
  slime: ['slime1', 'slime10', 'slime2', 'slime3', 'slime4', 'slime5', 'slime6', 'slime7'],
};

const CROWD_BASE = 0.24; // crowd bed volume in the stone arena
const rand = (a, b) => a + Math.random() * (b - a);

export class Sfx {
  /** @param {import('./audio.js').AudioPlayer} audio */
  constructor(audio) {
    this.audio = audio;
    this.buffers = new Map();
    this.last = new Map(); // pool key -> last picked name
    this.loops = new Map();
    this.cool = new Map(); // throttle: name -> time before it may play again
    this.active = new Set(); // playing one-shot sources, so stopAll() can cut them
    this.walked = 0;
    this.lastPos = null;
  }

  /** Decode every sample in the background once audio is unlocked. */
  async preload() {
    if (this.started) return;
    this.started = true;
    for (const n of NAMES) {
      try {
        const r = await fetch(`assets/audio/sfx/${n}.${EXT[n] ?? 'ogg'}`);
        if (r.ok) this.buffers.set(n, await this.audio.ctx.decodeAudioData(await r.arrayBuffer()));
      } catch { /* a missing file just leaves the beep fallback */ }
    }
  }

  ready(name) { return this.buffers.has(name); }

  _pick(pool) {
    if (typeof pool === 'string') return pool;
    const key = pool.join();
    let n;
    do { n = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && n === this.last.get(key));
    this.last.set(key, n);
    return n;
  }

  /**
   * @param {string|string[]} pool @param {{ vol?: number, rate?: number|[number, number], every?: number, delay?: number }} [o]
   * every: minimum seconds between plays of this pool; delay: seconds before it starts
   * @returns {boolean} played
   */
  play(pool, { vol = 1, rate = 1, every = 0, delay = 0 } = {}) {
    const c = this.audio.ctx;
    if (!c) return false;
    const name = this._pick(pool);
    const buf = this.buffers.get(name);
    if (!buf) return false;
    const ck = typeof pool === 'string' ? pool : pool.join();
    if (every && (this.cool.get(ck) ?? 0) > c.currentTime) return true;
    if (every) this.cool.set(ck, c.currentTime + every);
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.playbackRate.value = Array.isArray(rate) ? rand(rate[0], rate[1]) : rate;
    g.gain.value = vol;
    src.connect(g).connect(this.audio.master);
    src.start(c.currentTime + delay);
    this.active.add(src); src.onended = () => this.active.delete(src);
    return true;
  }

  /** Fade a looping bed in (or out with vol 0). */
  loop(name, vol, fade = 1.5) {
    const c = this.audio.ctx, buf = this.buffers.get(name);
    if (!c || !buf) return;
    let l = this.loops.get(name);
    if (!l && vol > 0) {
      const src = c.createBufferSource(), g = c.createGain();
      src.buffer = buf; src.loop = true; g.gain.value = 0.0001;
      src.connect(g).connect(this.audio.master); src.start();
      l = { src, g }; this.loops.set(name, l);
    }
    if (!l) return;
    const t = c.currentTime;
    l.g.gain.cancelScheduledValues(t); l.g.gain.setValueAtTime(Math.max(0.0001, l.g.gain.value), t);
    l.g.gain.linearRampToValueAtTime(Math.max(0.0001, vol), t + fade);
    if (vol <= 0) { l.src.stop(t + fade + 0.1); this.loops.delete(name); }
  }

  /** Cut every playing sample and fade out the loops (e.g. the Zombie dies, the inner monologue starts). */
  stopAll(fade = 0.15) {
    const c = this.audio.ctx;
    if (!c) return;
    for (const s of this.active) { try { s.stop(); } catch { /* already ended */ } }
    this.active.clear();
    for (const n of [...this.loops.keys()]) this.loop(n, 0, fade);
  }

  /** Footsteps: one step per ~20 px walked on the ground (read-only look at the player). */
  steps(player, walking) {
    if (!walking || player.z > 0 || player.state === 'dead') { this.lastPos = null; return; }
    if (this.lastPos) {
      this.walked += Math.hypot(player.x - this.lastPos.x, player.y - this.lastPos.y);
      if (this.walked >= 20) { this.walked = 0; this.play(POOLS.step, { vol: 0.08, rate: [0.95, 1.05] }); }
    }
    this.lastPos = { x: player.x, y: player.y };
  }
}

/** Per-speaker pitch of the dialogue blip. */
export const BLIP_RATE = { boboi: 1, guard: 0.7, oldman: 0.75, nenek: 0.8, mom: 1.15, sys: 1.5, zombie: 0.65, witch: 0.9, voice: 0.75 };

/** Events that have samples (everything else keeps its beep). */
export function installSfxEvents(bus, sfx) {
  const on = (n, fn) => bus.on(n, fn);
  let swell = 0;
  let pit = false; // the arena with a crowd (Zombie and Witch rounds)
  on(EVENTS.ROUND_INTRO, (e) => {
    pit = e.mobId === 'zombie' || e.mobId === 'witch';
    sfx.loop('crowd-loop', pit ? CROWD_BASE : 0);
    if (e.mobId === 'witch') sfx.play('witch-laugh', { vol: 0.7, delay: 1.4 });
  });
  on(EVENTS.RUN_START, () => { pit = false; clearTimeout(swell); sfx.loop('crowd-loop', 0); });
  on(EVENTS.RUN_END, (e) => { sfx.loop('crowd-loop', 0); if (e.won) sfx.play('victory', { vol: 0.7 }); });
  on(EVENTS.ROUND_CLEAR, () => { if (pit) sfx.play('crowd-applause', { vol: 0.4 }); });
  on(EVENTS.PLAYER_PERFECT_DODGE, () => { if (pit) sfx.play('crowd-cheer', { vol: 0.18, every: 2 }); });
  on(EVENTS.MOB_PHASE, (e) => {
    if (pit) {
      sfx.play('crowd-cheer', { vol: 0.28, every: 2 });
      // the crowd roars when the boss enrages: a random swell, then back to the base level
      sfx.loop('crowd-loop', rand(0.34, 0.48), 0.4);
      clearTimeout(swell);
      swell = setTimeout(() => { if (pit) sfx.loop('crowd-loop', CROWD_BASE, 2.5); }, rand(3000, 5000));
    }
    if (e.mobId === 'witch') sfx.play('witch-laugh', { vol: 0.7 });
  });
  on(EVENTS.MOB_DEAD, () => clearTimeout(swell)); // stopAll() already faded the bed; do not bring it back
  on(EVENTS.PLAYER_HURT, () => { if (pit) sfx.play('crowd-ooh', { vol: 0.4, every: 1.5 }); });
  on(EVENTS.MOB_DOWN, () => { if (pit) sfx.play('crowd-ooh', { vol: 0.48, every: 1.5 }); });
  on(EVENTS.UI_START, () => sfx.play('ui-click', { vol: 0.5 }));
  on(EVENTS.UI_RESTART, () => sfx.play('ui-click', { vol: 0.5 }));
  on(EVENTS.UI_PAUSE_TOGGLE, () => sfx.play('ui-click', { vol: 0.4, rate: 0.9 }));
}
