// Pixel art + colours for the mob boss bar (lane C). One theme per mob id (MobDef.id).
// Everything is drawn on tiny canvases (1 art pixel = 1 canvas pixel) and scaled up by CSS,
// so it stays crisp. Original art: nothing here is copied from another game.

export const EMBLEM = Object.freeze({ w: 13, h: 13 }); // art pixels, drawn at 2 game px each
export const ORN = Object.freeze({ w: 18, h: 13 });    // end ornament; the bar runs through row 6

const dot = (ctx, x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

/** Filled pixel disc; colour null cuts a hole (used for the crescent). */
function disc(ctx, cx, cy, r, c) {
  for (let y = -r; y <= r; y++) {
    const hw = Math.round(Math.sqrt(r * r - y * y));
    if (c) dot(ctx, cx - hw, cy + y, c, hw * 2 + 1, 1);
    else ctx.clearRect(cx - hw, cy + y, hw * 2 + 1, 1);
  }
}

function line(ctx, x0, y0, x1, y1, c) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    dot(ctx, x0, y0, c);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

/** Draw a character map ('.' = empty), centred vertically in the emblem canvas. */
function drawMap(ctx, rows, pal) {
  const oy = (EMBLEM.h - rows.length) >> 1;
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') dot(ctx, x, y + oy, pal[ch]); }));
}

// ---------- emblems (13 columns each) ----------
const SLIME = ['....ooooo....', '..oollgggoo..', '.olllgggggdo.', 'oglllggggggdo', 'ogwkggggwkgdo', 'ogwkggggwkgdo',
  'oggggkkkgggdo', 'oggggggggggdo', '.oddggggggdo.', '..ooooooooo..'];
const ZOMBIE = ['...ooooooo...', '..obbbbbbbo..', '.obbmmbbbbbo.', 'obbbbbbbbbbbo', 'obbkkbbbkkbbo', 'obkeekbkeekbo',
  'obbkkbbbbkkbo', '.obbbbkkkbbbo', '.obbbbbbbbbo.', '..osbsbsbso..', '...ooooooo...'];
const WITCH = ['......oo.....', '.....oppo....', '.....oppo....', '....opqpo....', '....oppvo....', '...opqppvo...', '...oppppvo...',
  '..ovvyyyvvo..', 'ovvvvvvvvvvvo', 'ovkeekvkeekvo', '.ovvkkvvvkkvo', '..ovvvvvvvo..', '...ooooooo...'];

// ---------- end ornaments (left end; the right one is this mirrored by CSS) ----------
function slimeOrn(ctx) {
  disc(ctx, 3, 6, 4, '#1c4d1c'); disc(ctx, 3, 6, 3, '#5fd35f'); dot(ctx, 1, 4, '#b6f5a0', 2, 2);
  for (const [x, len] of [[8, 4], [12, 3], [15, 5]]) {          // goo drips hanging off the bar
    dot(ctx, x, 8, '#1c4d1c', 3, len + 1); dot(ctx, x + 1, 8, '#5fd35f', 1, len);
  }
  dot(ctx, 10, 3, '#b6f5a0', 2, 2); dot(ctx, 14, 1, '#b6f5a0', 2, 2); dot(ctx, 7, 1, '#5fd35f');
}
function zombieOrn(ctx) {
  for (const y of [4, 8]) { disc(ctx, 2, y, 2, '#2b3320'); dot(ctx, 1, y - 1, '#d9d6b8', 2, 2); }   // bone knob
  dot(ctx, 3, 5, '#2b3320', 7, 3); dot(ctx, 3, 6, '#d9d6b8', 7, 1);                           // bone shaft
  for (const [x, len] of [[11, 5], [13, 4], [15, 3]]) {                                         // ribs, up and down
    dot(ctx, x, 7, '#2b3320', 2, len); dot(ctx, x, 8, '#d9d6b8', 1, len - 1);
    dot(ctx, x, 6 - len, '#2b3320', 2, len); dot(ctx, x, 7 - len, '#d9d6b8', 1, len - 1);
  }
  dot(ctx, 5, 8, '#8fb36a', 2, 2); dot(ctx, 8, 3, '#8fb36a', 2, 1);                             // rot
}
function witchOrn(ctx) {
  disc(ctx, 3, 6, 4, '#1d1030'); disc(ctx, 3, 6, 3, '#a98bff'); disc(ctx, 5, 5, 3, null);        // crescent moon
  for (const sgn of [-1, 1]) {                                                                   // thorny twigs
    const y = (v) => 6 + sgn * v;
    line(ctx, 17, y(1), 12, y(4), '#3b2370'); line(ctx, 12, y(4), 9, y(6), '#3b2370');
    line(ctx, 14, y(3), 15, y(5), '#7a4fd1'); line(ctx, 10, y(5), 11, y(6), '#7a4fd1');
  }
  for (const [x, y] of [[7, 1], [6, 11]]) {                                                      // sparkles
    dot(ctx, x, y, '#ff7bf0'); dot(ctx, x - 1, y, '#ffd0fa'); dot(ctx, x + 1, y, '#ffd0fa');
    dot(ctx, x, y - 1, '#ffd0fa'); dot(ctx, x, y + 1, '#ffd0fa');
  }
}

/**
 * fill/dark: bar colours · light: name colour · glow: halo and ENRAGED tint ·
 * track: empty bar · edge: bar outline.
 */
export const THEMES = Object.freeze({
  slime: { rows: SLIME, orn: slimeOrn, fill: '#5fd35f', dark: '#2f8f3a', light: '#b6f5a0', glow: '#7dff6a', track: '#18331c', edge: '#0d1f10',
    pal: { o: '#1c4d1c', g: '#5fd35f', l: '#b6f5a0', d: '#3d9a3d', w: '#ffffff', k: '#14301a' } },
  zombie: { rows: ZOMBIE, orn: zombieOrn, fill: '#9bbf5a', dark: '#5f7d35', light: '#e3e6b8', glow: '#9dff6a', track: '#222b17', edge: '#10150b',
    pal: { o: '#2b3320', b: '#d9d6b8', s: '#9a9776', k: '#15190f', e: '#7dff6a', m: '#8fb36a' } },
  witch: { rows: WITCH, orn: witchOrn, fill: '#b06bff', dark: '#6a34c7', light: '#e0c8ff', glow: '#c58bff', track: '#1f1236', edge: '#0d0618',
    pal: { o: '#1d1030', p: '#7a4fd1', q: '#a98bff', v: '#3b2370', y: '#ffd34d', e: '#ff7bf0', k: '#0d0618' } },
});

/** Used when a mob has no theme: no ornaments, bar in the mob's own colour. */
export const themeFor = (mobId, color) => THEMES[mobId] || ({
  rows: null, orn: null, fill: color, dark: color, light: '#f1e9d2', glow: color, track: '#20243a', edge: '#0e0f17', pal: null,
});

export function drawTheme(theme, emblemCtx, ornCtx) {
  emblemCtx.clearRect(0, 0, EMBLEM.w, EMBLEM.h);
  ornCtx.clearRect(0, 0, ORN.w, ORN.h);
  if (theme.rows) drawMap(emblemCtx, theme.rows, theme.pal);
  if (theme.orn) theme.orn(ornCtx);
}
