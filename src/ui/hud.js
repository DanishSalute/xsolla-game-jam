// DOM HUD (lane C): player HP + Focus pips, mob name/title + HP, bottom run stats.
// Reads game state every frame but writes to the DOM only when a shown value changed.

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
    const pbar = el('div', 'bar', left);
    this.playerFill = el('div', 'bar-fill bar-player', pbar);
    this.playerText = el('div', 'bar-text', pbar);
    const focus = el('div', 'focus', left);
    el('span', 'focus-label', focus, 'FOCUS');
    this.pips = [0, 1, 2].map(() => el('span', 'pip', focus));
    const dodge = el('div', 'focus dodge-row', left);
    el('span', 'focus-label dodge-label', dodge, 'DODGE');
    this.dodgePips = [0, 1].map(() => { const c = el('span', 'dpip', dodge); el('span', 'dpip-fill', c); return c; });

    const right = el('div', 'hud-right', this.root);
    this.mobLabel = el('div', 'hud-label', right);
    const mbar = el('div', 'bar', right);
    this.mobFill = el('div', 'bar-fill bar-mob', mbar);
    this.mobPhase = el('div', 'hud-phase', right);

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
      this.playerFill.style.width = `${p.health.ratio * 100}%`;
      this.playerFill.classList.toggle('low', p.health.ratio <= 0.35);
      this.playerText.textContent = `${hp}/${p.health.max}`;
    });
    this.set('focus', p.focus.value, (v) => {
      this.pips.forEach((pip, i) => { pip.classList.toggle('on', i < v); pip.classList.toggle('full', v >= p.focus.max); });
    });

    const st = p.stamina;
    this.dodgePips.forEach((pip, i) => {
      // Full charge = solid; the next one to come back shows its refill progress; the rest are empty.
      const fill = i < st.charges ? 1 : i === st.charges ? st.progress : 0;
      this.set(`dp${i}`, `${Math.round(fill * 20)}`, () => {
        pip.firstChild.style.height = `${fill * 100}%`;
        pip.classList.toggle('on', fill >= 1);
      });
    });

    const m = game.world.mob;
    this.set('mobShow', Boolean(m), (v) => { this.mobLabel.parentElement.hidden = !v; });
    if (m) {
      this.set('mobName', `${m.name}|${m.title}`, () => { this.mobLabel.textContent = `${m.name.toUpperCase()} · ${m.title}`; this.mobFill.style.background = m.color; });
      this.set('mobHp', `${m.health.current}/${m.health.max}`, () => { this.mobFill.style.width = `${m.health.ratio * 100}%`; });
      this.set('mobPhase', m.phase, (v) => { this.mobPhase.textContent = v > 1 ? 'ENRAGED' : ''; });
    }

    const r = game.run;
    const sc = game.score;
    this.set('bottom', `${r.round}|${sc.perfects}|${Math.floor(sc.time)}`, () => {
      this.bottom.textContent = `ROUND ${r.round + 1}/${r.rounds}   ·   PERFECT DODGES ${sc.perfects}   ·   ${sc.time.toFixed(0)}s`;
    });
  }

  /** Shake the HP bar when hurt (called from ui.js on player:hurt). */
  hurt() {
    this.playerFill.parentElement.classList.remove('shake');
    void this.playerFill.offsetWidth; // restart the CSS animation
    this.playerFill.parentElement.classList.add('shake');
  }
}
