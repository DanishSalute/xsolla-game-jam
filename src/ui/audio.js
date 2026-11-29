// Audio (lane C): placeholder WebAudio beeps for every gameplay moment until real files exist
// (task 22 swaps play() bodies for decoded sounds). Unlocks on the first key/click (autoplay rules).
// M toggles mute; suspends while paused / on sdk:pause.
import { EVENTS } from '../core/events.js';
import { Sfx, POOLS, installSfxEvents } from './sfx.js';

export class AudioPlayer {
  /** @param {import('../core/events.js').EventBus} bus */
  constructor(bus) {
    this.bus = bus;
    this.ctx = null;
    /** @type {(() => boolean) | null} return true to keep audio running while the game is paused (set by Ui for story scenes) */
    this.keepOnPause = null;
    this.muted = false;
    this.master = null;
    const unlock = () => this.unlock();
    window.addEventListener('keydown', unlock);
    window.addEventListener('pointerdown', unlock);
    this.sfx = new Sfx(this);
    this.installTable();
    installSfxEvents(bus, this.sfx);
  }

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !this.paused) this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      this.master.connect(this.ctx.destination);
      this.sfx.preload();
    } catch { this.ctx = null; }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.6;
  }

  setPaused(p) {
    this.paused = p;
    if (!this.ctx) return;
    if (p) this.ctx.suspend(); else this.ctx.resume();
  }

  /** One synth note. @param {number} f Hz @param {number} d seconds */
  beep(f, d, type = 'square', vol = 0.06, slide = 0, delay = 0) {
    const c = this.ctx;
    if (!c || this.muted) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + d + 0.02);
  }

  /** Rising magic charge-up that lasts the whole tell: swelling sine + octave shimmer + a tremolo that speeds up. */
  chargeUp(d = 0.5) {
    const c = this.ctx;
    if (!c || this.muted) return;
    const t = c.currentTime;
    const end = t + d;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, end - 0.03); // swell to the release
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.04);
    const trem = c.createGain(); // tremolo depth on the swell
    trem.gain.value = 0.7;
    const lfo = c.createOscillator();
    const lfoDepth = c.createGain();
    lfo.frequency.setValueAtTime(8, t);
    lfo.frequency.exponentialRampToValueAtTime(34, end);
    lfoDepth.gain.value = 0.3;
    lfo.connect(lfoDepth).connect(trem.gain);
    g.connect(trem).connect(this.master);
    for (const [type, from, to, vol] of [['sine', 220, 880, 1], ['triangle', 440, 1760, 0.45]]) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(to, end);
      og.gain.value = vol;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(end + 0.06);
    }
    lfo.start(t);
    lfo.stop(end + 0.06);
  }

  noise(d, vol = 0.08, delay = 0) {
    const c = this.ctx;
    if (!c || this.muted) return;
    const n = Math.floor(c.sampleRate * d);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = vol;
    src.buffer = buf;
    src.connect(g).connect(this.master);
    src.start(c.currentTime + delay);
  }

  /** The event -> sound table (docs/architecture/04-gameplay-spec.md §8). */
  installTable() {
    const on = (n, fn) => this.bus.on(n, fn);
    on(EVENTS.PLAYER_DODGE, () => this.beep(520, 0.08, 'triangle', 0.04, -300));
    on(EVENTS.PLAYER_PERFECT_DODGE, (e) => {
      const up = 1 + 0.12 * e.focus;
      this.beep(880 * up, 0.12, 'triangle', 0.08, 600);
      this.beep(1320 * up, 0.2, 'triangle', 0.06, 300, 0.07);
    });
    on(EVENTS.PLAYER_FOCUS, (e) => { if (e.full) { this.beep(660, 0.1, 'square', 0.05); this.beep(990, 0.25, 'square', 0.05, 0, 0.1); } });
    on(EVENTS.PLAYER_STRIKE, () => { if (!this.sfx.play(POOLS.slash, { vol: 0.7, rate: [0.92, 1.1] })) this.beep(700, 0.05, 'square', 0.03, -250); });
    on(EVENTS.PLAYER_SKILL, () => { if (!this.sfx.play('magic7', { vol: 0.8 })) { this.beep(220, 0.4, 'sawtooth', 0.09, -120); this.noise(0.3, 0.1); } });
    on(EVENTS.PLAYER_SKILL_DENIED, () => this.beep(160, 0.08, 'square', 0.04));
    on(EVENTS.PLAYER_HURT, () => { if (!this.sfx.play(POOLS.hurt, { vol: 0.8, rate: [0.95, 1.05] })) { this.beep(150, 0.25, 'sawtooth', 0.08, -90); this.noise(0.12, 0.06); } });
    on(EVENTS.PLAYER_DEAD, () => this.beep(220, 0.8, 'sawtooth', 0.08, -180));
    on(EVENTS.MOB_TELEGRAPH, (e) => {
      // Witch charges the ball: the sampled fire-magic sound, else the synth swell over the whole tell
      if (e.attackId === 'magicBall') { if (!this.sfx.play('witch-charge', { vol: 1.5 })) this.chargeUp(e.duration); }
      else this.beep(320, 0.06, 'square', 0.03);
    });
    on(EVENTS.MOB_TELEGRAPH_LOCK, () => this.beep(480, 0.04, 'square', 0.03));
    on(EVENTS.MOB_ATTACK, (e) => {
      const S = this.sfx;
      // sampled attacks: slime hops, slime bubbles, zombie claws and charge
      if ((e.attackId === 'hopSlam' || e.attackId === 'tripleHop') && S.play(POOLS.slime, { vol: 0.7, rate: [0.92, 1.08] })) return;
      if (e.attackId === 'bubbleVolley' && S.play('bubble', { vol: 0.7, rate: [0.95, 1.05] })) return;
      if (['swipe', 'frenzySwipe', 'charge'].includes(e.attackId) && S.play('zombie-moan', { vol: 0.7, rate: [0.8, 1.0], every: 0.8 })) return;
      if (e.attackKind === 'slam') { this.beep(80, 0.3, 'sawtooth', 0.09, -40); this.noise(0.2, 0.08); }
      else if (e.attackKind === 'volley') this.beep(440, 0.12, 'square', 0.04, 200);
      else if (e.attackKind === 'lunge') this.beep(200, 0.22, 'sawtooth', 0.06, -110);
      else if (e.attackKind === 'swipe') this.noise(0.1, 0.07);
      else if (e.attackKind === 'lob') this.beep(600, 0.2, 'triangle', 0.04, -300);
    });
    on(EVENTS.MOB_HIT, (e) => { if (this.sfx.play(e.big ? POOLS.clash : POOLS.hit, { vol: e.big ? 0.9 : 0.7, rate: e.big ? [0.85, 0.95] : [0.95, 1.08] })) return; this.beep(e.big ? 110 : 520, e.big ? 0.35 : 0.06, e.big ? 'sawtooth' : 'square', e.big ? 0.1 : 0.05, e.big ? -60 : -250); });
    on(EVENTS.MOB_PHASE, () => { this.beep(90, 0.6, 'sawtooth', 0.1, 60); this.noise(0.5, 0.06); });
    on(EVENTS.MOB_DOWN, () => this.beep(200, 0.5, 'triangle', 0.06, -150));
    on(EVENTS.MOB_RISE, () => { this.sfx.play('zombie-moan', { vol: 0.9, rate: 0.7 }); this.beep(110, 0.5, 'sawtooth', 0.05, 220); });
    on(EVENTS.MOB_BLINK_START, () => this.beep(900, 0.3, 'sine', 0.05, -600));
    on(EVENTS.HAZARD_SPAWN, () => { this.noise(0.25, 0.08); this.beep(300, 0.2, 'sine', 0.04, -200); });
    on(EVENTS.MOB_DEAD, () => { this.sfx.stopAll(); [523, 659, 784].forEach((f, i) => this.beep(f, i === 2 ? 0.3 : 0.15, 'square', 0.06, 0, i * 0.12)); });
    on(EVENTS.ROUND_INTRO, () => { this.noise(0.4, 0.05); this.beep(196, 0.3, 'square', 0.05, 0, 0.05); this.beep(262, 0.4, 'square', 0.05, 0, 0.3); });
    on(EVENTS.RUN_END, (e) => {
      if (e.won && this.sfx.ready('victory')) return; // the sampled sting plays instead (sfx.js)
      const notes = e.won ? [523, 659, 784, 1047] : [392, 330, 262];
      notes.forEach((f, i) => this.beep(f, 0.25, 'square', 0.06, 0, i * 0.18));
    });
    on(EVENTS.UI_MUTE, ({ muted }) => this.setMuted(muted));
    on(EVENTS.SDK_PAUSE, () => this.setPaused(true));
    on(EVENTS.GAME_STATE, ({ to }) => this.setPaused(to === 'paused' && !this.keepOnPause?.())); // story scenes pause the game but the music keeps playing
  }
}
