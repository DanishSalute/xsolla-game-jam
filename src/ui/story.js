// Story scenes (lane C): a bedroom backdrop (or black "inside the game") with a dialogue box, portrait and
// typewriter text. Scripts: story-script.js. The intro plays once per page load before round 1
// (title -> story -> glitch out -> run); the turning-point scene plays between rounds 2 and 3 (the game is
// paused for it); the epilogue plays after CHAMPION. Enter / Space / click advance
// (finishing the typing first), Esc skips the scene. `?nostory` in the URL turns every scene off.
// It only draws DOM and calls onDone(); gameplay never knows it ran.
import { UI_TUNING } from './tuning.js';
import { BLIP_RATE } from './sfx.js';
import { SCRIPTS, SPEAKERS } from './story-script.js';
import { ROOM, TV, PORTRAIT, drawBedroom, makePortraits } from './story-art.js';
import { drawVillage } from './story-village.js';

const el = (tag, cls, parent) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (parent) parent.appendChild(e);
  return e;
};

export class Story {
  /** @param {HTMLElement} root @param {() => ({ beep: Function } | null)} getAudio
   *  @param {import('../core/input.js').Input} input used to swallow the key presses the story handles itself */
  constructor(root, getAudio, input) {
    this.getAudio = getAudio;
    this.input = input;
    this.introSeen = false;
    this.active = false;
    this.script = null;
    this.scriptName = null;
    this.style = 'glitch';
    this.line = -1;
    this.shown = 0;
    this.lastBlip = 0;
    this.onDone = null;

    this.root = el('div', 'story', root);
    this.root.hidden = true;
    const bg = el('canvas', 'story-bg', this.root);
    bg.width = ROOM.w;
    bg.height = ROOM.h;
    drawBedroom(bg);
    const village = el('canvas', 'story-bg story-village', this.root);
    village.width = ROOM.w;
    village.height = ROOM.h;
    drawVillage(village);
    this.tv = el('div', 'story-tv', this.root);
    this.tv.style.cssText = `left:calc(var(--u) * ${TV.x});top:calc(var(--u) * ${TV.y});width:calc(var(--u) * ${TV.w});height:calc(var(--u) * ${TV.h})`;
    this.tvText = el('div', 'story-tv-text', this.tv);
    el('div', 'story-shade', this.root);

    this.portraits = makePortraits();
    this.portraitWrap = el('div', 'story-portrait', this.root);
    this.portraitCanvas = el('canvas', '', this.portraitWrap);
    this.portraitCanvas.width = PORTRAIT.w;
    this.portraitCanvas.height = PORTRAIT.h;
    this.name = el('div', 'story-name', this.root);
    this.box = el('div', 'story-box', this.root);
    this.text = el('p', 'story-text', this.box);
    this.next = el('span', 'story-next', this.box);
    this.next.textContent = '▼';
    this.hint = el('div', 'story-hint', this.root);
    this.hint.textContent = 'ENTER next · ESC skip';

    this.root.addEventListener('pointerdown', (e) => { e.preventDefault(); this.advance(); });
    // input.js (registered earlier) has already buffered these keys; drop them so the game doesn't also act on them
    // (Esc = pause, Enter/Space = restart after a run ends).
    window.addEventListener('keydown', (e) => {
      if (!this.active || e.repeat) return;
      if (e.code === 'Escape') { this.input?.consume('pause'); this.finish(); }
      else if (e.code === 'KeyP') this.input?.consume('pause'); // P would pause/resume the game under the scene
      else if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { this.input?.consume('confirm'); this.advance(); }
    });
  }

  enabled() {
    return UI_TUNING.story.enabled && !/[?&]nostory\b/.test(location.search);
  }

  /** The intro shows on the first start only. */
  shouldPlayIntro() {
    return this.enabled() && !this.introSeen;
  }

  /** @param {'intro'|'zombie'|'witch'|'enrage'|'turning'|'exit'|'epilogue'} name @param {() => void} [onDone] called when the scene ends (finished or skipped)
   *  @param {boolean} [fadeIn] fade the scene in from the live game (to black for a 'dark' first line) instead of cutting to it */
  play(name, onDone, fadeIn = false) {
    if (name === 'intro') this.introSeen = true;
    this.scriptName = name;
    const sc = SCRIPTS[name];
    this.script = typeof sc === 'function' ? sc() : sc; // 'enrage' picks its line at random each time
    this.style = name === 'intro' ? 'glitch' : 'fade';
    this.active = true;
    this.onDone = onDone;
    this.root.classList.remove('out', 'fade', 'fadein', 'hot', 'dark', 'village', 'game', 'enrage');
    this.tvText.textContent = '';
    this.root.hidden = false;
    if (fadeIn) this.root.classList.add('fadein');
    this.line = -1;
    this.advance();
  }

  /** Complete the typing, or go to the next line, or end after the last one. */
  advance() {
    if (!this.active) return;
    if (this.line >= 0 && this.shown < this.script[this.line].text.length) { this.shown = this.script[this.line].text.length; this.render(); return; }
    if (this.line + 1 >= this.script.length) { this.finish(); return; }
    this.line++;
    this.shown = 0;
    this.lastBlip = 0;
    const l = this.script[this.line];
    const sp = l.who ? SPEAKERS[l.who] : null;
    const hasPortrait = Boolean(sp?.portrait);
    this.root.classList.toggle('hot', Boolean(l.hot));
    this.root.classList.toggle('enrage', Boolean(l.red)); // red box and name for the enraged Witch
    this.root.classList.toggle('dark', l.bg === 'dark');
    this.root.classList.toggle('village', l.bg === 'village');
    this.root.classList.toggle('game', l.bg === 'game');
    this.root.parentElement?.classList.toggle('story-game', l.bg === 'game'); // hides the PAUSED screen under the scene
    this.root.classList.toggle('nop', !hasPortrait);
    this.root.classList.toggle('narration', !sp);
    this.root.classList.toggle('system', Boolean(sp?.system));
    if ('tv' in l) this.tvText.textContent = l.tv;
    this.portraitWrap.hidden = !hasPortrait;
    this.name.hidden = !sp;
    if (sp) this.name.textContent = sp.name;
    if (hasPortrait) {
      const set = this.portraits[l.who];
      const img = set[l.mood] || Object.values(set)[0];
      this.portraitCanvas.width = img.width; // resizing also clears it; CSS scales it into the same slot
      this.portraitCanvas.height = img.height;
      this.portraitCanvas.getContext('2d').drawImage(img, 0, 0);
    }
    this.render();
  }

  render() {
    const l = this.script[this.line];
    this.text.textContent = l.text.slice(0, Math.floor(this.shown));
    this.next.hidden = this.shown < l.text.length;
  }

  /** Typewriter. @param {number} dt real seconds */
  update(dt) {
    if (!this.active || this.line < 0) return;
    const l = this.script[this.line];
    if (this.shown >= l.text.length) return;
    const before = Math.floor(this.shown);
    this.shown = Math.min(l.text.length, this.shown + dt * UI_TUNING.story.charsPerSecond);
    if (Math.floor(this.shown) === before) return;
    this.render();
    const ch = l.text[Math.floor(this.shown) - 1];
    if (l.who && ch !== ' ' && (this.lastBlip += 1) % 2 === 0) {
      const a = this.getAudio();
      if (!a?.sfx.play('dialogue', { vol: 0.22, rate: [(BLIP_RATE[l.who] ?? 1) * 0.95, (BLIP_RATE[l.who] ?? 1) * 1.05] })) a?.beep(260 + Math.random() * 60, 0.03, 'square', 0.015);
    }
  }

  /** End the scene: call onDone, then glitch the room away (intro) or fade it (epilogue). */
  finish() {
    if (!this.active) return;
    this.active = false;
    this.root.parentElement?.classList.remove('story-game');
    this.onDone?.();
    const cls = this.style === 'glitch' ? 'out' : 'fade';
    const hide = () => { this.root.hidden = true; this.root.classList.remove('out', 'fade'); this.root.parentElement?.classList.remove('story-game'); };
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { hide(); return; }
    this.root.classList.remove('fadein'); // its animation would override the fade-out below
    this.root.classList.add(cls);
    this.root.addEventListener('animationend', (e) => { if (e.animationName === 'storyout' || e.animationName === 'storyfade') hide(); }, { once: true });
    setTimeout(hide, UI_TUNING.story.glitchMs + 300); // fallback if animationend never fires
  }
}
