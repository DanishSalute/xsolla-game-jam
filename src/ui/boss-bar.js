// Mob boss bar (lane C): emblem in the middle, name left / title right, the bar runs out to
// ornaments at both ends and drains toward the emblem. Look is per mob (boss-art.js THEMES).
// Writes to the DOM only when a shown value changed.
import { EMBLEM, ORN, themeFor, drawTheme } from './boss-art.js';

const el = (tag, cls, parent, text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent.appendChild(e);
  return e;
};

const canvas = (cls, parent, size) => {
  const c = el('canvas', cls, parent);
  c.width = size.w;
  c.height = size.h;
  return c;
};

export class BossBar {
  /** @param {HTMLElement} parent */
  constructor(parent) {
    this.root = el('div', 'boss', parent);
    this.root.hidden = true;
    this.ornL = canvas('boss-orn l', this.root, ORN);
    this.ornR = canvas('boss-orn r', this.root, ORN);
    this.emblem = canvas('boss-emblem', this.root, EMBLEM);
    // Two half tracks, both anchored at the outer ends so the bar drains toward the emblem.
    this.halves = ['l', 'r'].map((side) => {
      const track = el('div', `boss-track ${side}`, this.root);
      return { ghost: el('div', 'boss-ghost', track), fill: el('div', 'boss-fill', track), ticks: el('div', 'boss-ticks', track) };
    });
    this.nameL = el('div', 'boss-name l', this.root);
    this.nameR = el('div', 'boss-name r', this.root);
    this.phase = el('div', 'boss-phase', this.root);
    this.last = {};
  }

  set(key, value, apply) {
    if (this.last[key] === value) return;
    this.last[key] = value;
    apply(value);
  }

  /** @param {import('../core/types.js').MobView | null} m */
  update(m) {
    this.set('show', Boolean(m), (v) => { this.root.hidden = !v; });
    if (!m) return;

    this.set('mob', `${m.mobId}|${m.color}`, () => {
      const t = themeFor(m.mobId, m.color);
      drawTheme(t, this.emblem.getContext('2d'), this.ornL.getContext('2d'));
      // Right ornament is the left one mirrored by CSS, so draw it too (same pixels).
      const r = this.ornR.getContext('2d');
      r.clearRect(0, 0, ORN.w, ORN.h);
      r.drawImage(this.ornL, 0, 0);
      const s = this.root.style;
      s.setProperty('--bf', t.fill); s.setProperty('--bd', t.dark); s.setProperty('--bl', t.light);
      s.setProperty('--bg', t.glow); s.setProperty('--bt', t.track); s.setProperty('--be', t.edge);
      this.root.dataset.mob = m.mobId;
    });
    this.set('name', `${m.name}|${m.title}`, () => {
      this.nameL.textContent = m.name.toUpperCase();
      this.nameR.textContent = m.title.toUpperCase();
    });

    const pct = `${Math.round(m.health.ratio * 1000) / 10}%`;
    this.set('hp', pct, () => {
      const dropped = parseFloat(pct) < parseFloat(this.last.hpPrev ?? '100');
      this.last.hpPrev = pct;
      for (const h of this.halves) {
        h.fill.style.width = pct;
        h.ghost.style.width = pct;
        if (dropped) { h.fill.classList.remove('hit'); void h.fill.offsetWidth; h.fill.classList.add('hit'); }
      }
    });
    this.set('phase', m.phase, (v) => {
      this.root.classList.toggle('enraged', v > 1);
      this.phase.textContent = v > 1 ? 'ENRAGED' : '';
    });
  }
}
