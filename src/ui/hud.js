// DOM HUD (lane C): player HP + Focus pips, mob name/title + HP, bottom run stats.
// Reads game state every frame but writes to the DOM only when a shown value changed.

import { UI_TUNING } from './tuning.js';
import { BossBar } from './boss-bar.js';

// Pixel heart, 11x10. o outline, r body, d shade, h gloss.
const HEART = [
  '..ooo.ooo..',
  '.orrrorrro.',
  'orhhrrrrrro',
  'orhrrrrrrdo',
  'orrrrrrrrdo',
  'orrrrrrrrdo',
  '.orrrrrrdo.',
  '..orrrrdo..',
  '...orrdo...',
  '....ooo....',
];
const HEART_FILL = { o: '#3a0d14', r: '#e8333f', d: '#a3182b', h: '#ffb0b6' };

const heartSvg = () => {
  const rects = HEART.flatMap((row, y) => [...row].map((c, x) => (c === '.' ? '' : `<rect x="${x}" y="${y}" width="1" height="1" fill="${HEART_FILL[c]}"/>`))).join('');
  return `<svg class="hp-heart" viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
};

/** Bar colour name for an HP ratio (UI_TUNING.hpLevels, red below the last step). */
const hpLevel = (ratio) => (UI_TUNING.hpLevels.find((l) => ratio > l.above) || { name: 'red' }).name;

const el = (tag, cls, parent, text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent.appendChild(e);
  return e;
};

export class Hud {
  /** @param {HTMLElement} root */
  constructor(root) {
    this.root = el('div', 'hud', root);
    const left = el('div', 'hud-left', this.root);
    this.playerLabel = el('div', 'hud-label', left, 'YOU');
    this.playerRow = el('div', 'hpbar', left);
    this.playerRow.insertAdjacentHTML('afterbegin', heartSvg());
    const pbar = el('div', 'bar', this.playerRow);
    this.playerFill = el('div', 'bar-fill bar-player hp-green', pbar);
    const segs = el('div', 'bar-segs', pbar);
    segs.style.setProperty('--seg', `${100 / UI_TUNING.hpSegments}%`);
    this.playerText = el('div', 'bar-text', pbar);
    const focus = el('div', 'focus', left);
    el('span', 'focus-label', focus, 'FOCUS');
    this.pips = [0, 1, 2].map(() => el('span', 'pip', focus));
    const dodge = el('div', 'focus dodge-row', left);
    el('span', 'focus-label dodge-label', dodge, 'DODGE');
    this.dodgePips = [0, 1].map(() => { const c = el('span', 'dpip', dodge); el('span', 'dpip-fill', c); return c; });

    this.boss = new BossBar(this.root);

    const guide = el('div', 'controls-guide', this.root);
    for (const [k, a] of [['SPACE', 'DODGE'], ['J', 'STRIKE'], ['K', 'SKILL']]) {
      const row = el('div', 'cg-row', guide);
      el('span', 'cg-key', row, k);
      el('span', 'cg-act', row, a);
    }

    this.bottom = el('div', 'hud-bottom', this.root);
    this.last = {};
  }

  /** Only touch the DOM when the value differs from last frame. */
  set(key, value, apply) {
    if (this.last[key] === value) return;
    this.last[key] = value;
    apply(value);
  }

  /** @param {import('../game/game.js').Game} game */
  update(game) {
    const s = game.state;
    const show = s === 'intro' || s === 'fighting' || s === 'between' || s === 'paused';
    this.set('show', show, (v) => { this.root.hidden = !v; });
    if (!show) return;

    const p = game.world.player;
    const hp = Math.ceil(p.health.current);
    this.set('php', hp, () => {
      // Fill in whole blocks (any HP left shows at least one), like the segmented bars in the art reference.
      const n = UI_TUNING.hpSegments;
      const blocks = Math.ceil(p.health.ratio * n - 1e-6);
      const level = hpLevel(p.health.ratio);
      this.playerFill.style.width = `${(blocks / n) * 100}%`;
      this.playerFill.className = `bar-fill bar-player hp-${level}`;
      this.playerRow.dataset.level = level;
      this.playerText.textContent = `${hp}/${p.health.max}`;
    });
    this.set('focus', p.focus.value, (v) => {
      this.pips.forEach((pip, i) => { pip.classList.toggle('on', i < v); pip.classList.toggle('full', v >= p.focus.max); });
    });

    const st = p.stamina;
    this.dodgePips.forEach((pip, i) => {
      // Full charge = solid; the next one to come back shows its refill progress; the rest are empty.
      const fill = i < st.charges ? 1 : i === st.charges ? Math.floor(st.progress * 4) / 4 : 0; // chunky quarter steps
      this.set(`dp${i}`, `${Math.round(fill * 20)}`, () => {
        pip.firstChild.style.height = `${fill * 100}%`;
        pip.classList.toggle('on', fill >= 1);
      });
    });

    this.boss.update(game.world.mob);

    const r = game.run;
    const sc = game.score;
    this.set('bottom', `${r.round}|${sc.perfects}|${Math.floor(sc.time)}`, () => {
      this.bottom.textContent = `ROUND ${r.round + 1}/${r.rounds}   ·   PERFECT DODGES ${sc.perfects}   ·   ${sc.time.toFixed(0)}s`;
    });
  }

  /** Shake the HP bar when hurt (called from ui.js on player:hurt). */
  hurt() {
    this.playerRow.classList.remove('shake');
    void this.playerRow.offsetWidth; // restart the CSS animation
    this.playerRow.classList.add('shake');
  }
}
