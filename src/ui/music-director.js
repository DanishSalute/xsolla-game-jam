// Music director (lane C): plays one looping soundtrack file per scene and crossfades between them.
// Files: assets/audio/music/*.ogg (CC0, credits in docs/credits.md). Goes through AudioPlayer's master
// gain, so the M key mutes it and sdk:pause suspends it. It waits for the first key press / click (browsers
// block audio until then), loads tracks on demand and caches the decoded audio.

const FILES = {
  title: 'title', calm: 'calm', void: 'void', slime: 'slime', zombieIntro: 'zombie-intro', zombie: 'zombie',
  cottage: 'cottage', witchIntro: 'witch-intro', witch: 'witch', gameover: 'gameover',
};
/** Tracks that play once instead of looping. */
const ONCE = new Set(['gameover']);
const VOLUME = 0.55;
const FADE = 1.2;

export class MusicDirector {
  /** @param {import('./audio.js').AudioPlayer} audio */
  constructor(audio) {
    this.audio = audio;
    this.buffers = new Map();
    this.loading = new Map();
    this.want = null;
    this.playing = null; // { key, src, gain }
  }

  _load(key) {
    if (this.buffers.has(key)) return Promise.resolve(this.buffers.get(key));
    if (!this.loading.has(key)) {
      this.loading.set(key, fetch(`assets/audio/music/${FILES[key]}.ogg`)
        .then((r) => { if (!r.ok) throw new Error(`music ${key}: ${r.status}`); return r.arrayBuffer(); })
        .then((b) => this.audio.ctx.decodeAudioData(b))
        .then((buf) => { this.buffers.set(key, buf); return buf; })
        .catch((e) => { this.loading.delete(key); console.warn(e.message); return null; }));
    }
    return this.loading.get(key);
  }

  /** Ask for a track; does nothing until audio is unlocked, then crossfades to it. @param {string|null} key */
  play(key) {
    if (!key || key === this.want || !this.audio.ctx || !FILES[key]) return;
    this.want = key;
    if (!this.preloading) this._preload();
    this._load(key).then((buf) => {
      if (!buf) { if (this.want === key) this.want = null; return; } // failed to load: allow a retry on the next request
      if (this.want === key) this._crossfade(key, buf);
    });
  }

  /** Decode the other tracks in the background, one at a time, so scene changes don't wait. */
  async _preload() {
    this.preloading = true;
    for (const key of Object.keys(FILES)) await this._load(key);
  }

  _crossfade(key, buf) {
    const c = this.audio.ctx, t = c.currentTime;
    const src = c.createBufferSource(), gain = c.createGain();
    src.buffer = buf; src.loop = !ONCE.has(key);
    gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(VOLUME, t + FADE);
    src.connect(gain).connect(this.audio.master);
    src.start();
    const old = this.playing;
    if (old) {
      old.gain.gain.cancelScheduledValues(t); old.gain.gain.setValueAtTime(old.gain.gain.value, t); old.gain.gain.linearRampToValueAtTime(0.0001, t + FADE);
      old.src.stop(t + FADE + 0.1);
    }
    this.playing = { key, src, gain };
  }
}
