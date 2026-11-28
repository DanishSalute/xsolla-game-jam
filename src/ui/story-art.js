// Story art (lane C): the bedroom backdrop and Boboi's portrait, drawn in code (no image files).
// Original pixel art in the spirit of the references: striped green wallpaper, wooden shelves,
// a snowy night window, a bed and an old TV with a green screen.

import { drawNenek, NENEK_MOODS } from './story-village.js';

export const ROOM = Object.freeze({ w: 480, h: 270 });
/** The TV screen in game pixels; a glowing overlay is placed exactly here. */
export const TV = Object.freeze({ x: 388, y: 118, w: 40, h: 42 });
export const PORTRAIT = Object.freeze({ w: 40, h: 52 });
export const MOODS = Object.freeze(['neutral', 'sleepy', 'happy', 'worried', 'shocked']);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ell = (c, cx, cy, rx, ry, col) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); }
};

const BOOKS = ['#3b7fd8', '#d8453b', '#e0b13b', '#2f9e6a', '#8a5ad8', '#46c8f0', '#d8884a', '#e8e4d8'];
const W = { dark: '#4a2412', mid: '#7a4226', wood: '#8a4a2a', light: '#b0623a', hi: '#d8844a' };

function bookshelf(c, f, r, x, y, w, h, plant) {
  f(W.dark, x - 3, y + 6, w + 6, h - 6); f(W.dark, x + 8, y, w - 16, 6); f(W.dark, x + 3, y + 3, w - 6, 4); // body + arched top
  f(W.wood, x, y + 8, w, h - 8); f(W.light, x, y + 8, 2, h - 8); f(W.hi, x + 8, y + 1, w - 16, 1);
  f('#24110b', x + 4, y + 11, w - 8, h - 16);
  const rows = 5, rh = Math.floor((h - 16) / rows);
  for (let i = 0; i < rows; i++) {
    const base = y + 11 + (i + 1) * rh - 3;
    for (let bx = x + 5; bx < x + w - 10;) {
      const bw = 3 + Math.floor(r() * 3), bh = rh - 9 - Math.floor(r() * 5);
      if (r() < 0.14) { bx += 4; continue; }
      const col = BOOKS[Math.floor(r() * BOOKS.length)];
      f(col, bx, base - bh, bw, bh); f('rgba(255,255,255,0.35)', bx, base - bh, 1, bh); f('rgba(0,0,0,0.3)', bx + bw - 1, base - bh, 1, bh);
      bx += bw;
    }
    f(W.wood, x + 4, base, w - 8, 3); f(W.light, x + 4, base, w - 8, 1);
  }
  if (plant) { // pot + leaves on the top shelf
    f('#c23b3b', x + w - 24, y + 24, 10, 9); ell(c, x + w - 19, y + 18, 8, 7, '#2f8a3a'); ell(c, x + w - 22, y + 15, 4, 4, '#4aa83a');
  }
}

export function drawBedroom(canvas) {
  const c = canvas.getContext('2d');
  const r = rng(11);
  const f = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // wallpaper stripes, brick trim, floor
  f('#2d6b66', 0, 0, 480, 222);
  for (let x = 0; x < 480; x += 4) f('#37807a', x, 0, 2, 222);
  f(W.mid, 0, 0, 480, 14);
  for (let row = 0; row < 2; row++) for (let x = (row ? 6 : 0); x < 480; x += 12) f(W.dark, x, row * 7, 1, 7);
  f(W.dark, 0, 6, 480, 1); f(W.hi, 0, 13, 480, 1); f('rgba(0,0,0,0.3)', 0, 14, 480, 4);
  f('#3b2418', 0, 222, 480, 48);
  for (let y = 226; y < 270; y += 9) f('#2a1810', 0, y, 480, 1);
  f(W.mid, 0, 212, 480, 10); f(W.light, 0, 212, 480, 1); f(W.dark, 0, 221, 480, 1);

  // posters on the left wall
  f('#2f9e6a', 2, 62, 18, 52); for (let i = 0; i < 36; i++) f(['#d8453b', '#e0b13b', '#1f6a4a'][i % 3], 3 + Math.floor(r() * 15), 63 + Math.floor(r() * 49), 2, 2);
  f('#e08a3a', 4, 124, 16, 44); f('#3b7fd8', 10, 132, 4, 4); f('#3b7fd8', 9, 136, 6, 12); f('#3b7fd8', 8, 148, 2, 10); f('#3b7fd8', 13, 148, 2, 10);

  // bookshelves, shadows on the wall to their right
  f('rgba(0,0,0,0.18)', 96, 40, 6, 176); f('rgba(0,0,0,0.18)', 172, 40, 6, 176);
  bookshelf(c, f, r, 24, 34, 72, 182, false);
  bookshelf(c, f, r, 100, 38, 72, 178, true);

  // window with blind, snow and sill
  f(W.dark, 196, 20, 92, 138); f(W.light, 198, 22, 88, 132); f(W.hi, 198, 22, 88, 2);
  f('#1f2a55', 204, 26, 76, 18); for (let y = 29; y < 44; y += 4) f('#34408a', 204, y, 76, 1);
  f('#3f9be8', 204, 44, 76, 102);
  f('#7fc4ff', 206, 46, 6, 96); f('#7fc4ff', 246, 46, 6, 96);
  for (let i = 0; i < 46; i++) f('#ffffff', 206 + Math.floor(r() * 72), 46 + Math.floor(r() * 98), r() < 0.3 ? 2 : 1, r() < 0.3 ? 2 : 1);
  f(W.wood, 239, 44, 4, 102); f(W.wood, 204, 92, 76, 4); f(W.hi, 239, 44, 1, 102);
  f(W.light, 192, 154, 100, 6); f(W.mid, 192, 160, 100, 3); f('rgba(0,0,0,0.2)', 288, 26, 6, 132);

  // wall shelf with a toy robot
  f(W.dark, 336, 110, 74, 5); f(W.light, 336, 110, 74, 1);
  f('#c8763a', 352, 66, 40, 44); f('#a85a30', 352, 66, 40, 4); f('#46c8f0', 362, 78, 10, 8); f('#46c8f0', 376, 78, 10, 8); f('#2a1610', 364, 94, 20, 4);
  f(W.dark, 336, 116, 74, 40); f('#1f130e', 340, 120, 66, 32);
  f('#e0b13b', 352, 134, 8, 14); f('#d8884a', 372, 136, 6, 12); f('#8a5ad8', 386, 138, 8, 10); f('#46c8f0', 344, 146, 14, 4);
  f(W.light, 336, 154, 74, 3); f('rgba(0,0,0,0.2)', 410, 70, 6, 90);

  // dresser, TV and keyboard
  f('rgba(0,0,0,0.2)', 458, 110, 8, 140);
  f(W.dark, 370, 168, 90, 82); f(W.wood, 372, 172, 86, 76); f(W.light, 370, 166, 90, 6); f(W.hi, 370, 166, 90, 1);
  for (let i = 0; i < 3; i++) { const y = 178 + i * 22; f(W.mid, 376, y, 78, 18); f(W.light, 376, y, 78, 2); f('#e0b13b', 406, y + 7, 16, 3); }
  f(W.dark, 372, 248, 6, 6); f(W.dark, 452, 248, 6, 6);
  f(W.dark, 376, 102, 78, 66); f(W.wood, 378, 104, 74, 62); f(W.light, 378, 104, 74, 2);
  f('#12121a', 384, 112, 48, 52); f('#06140a', TV.x, TV.y, TV.w, TV.h);
  f('#46c8f0', 438, 112, 8, 8); f('#e0b13b', 438, 124, 8, 4); f('#d8453b', 438, 132, 8, 4); f('#46c8f0', 438, 140, 8, 8);
  f('#5a8ab0', 378, 165, 52, 7); for (let x = 380; x < 428; x += 4) f('#a8c8e0', x, 166, 3, 2);

  // rug
  f('#b8302e', 250, 236, 230, 34); f('#e0b13b', 250, 236, 230, 2); f('#3b7fd8', 250, 244, 230, 2);
  for (let x = 262; x < 480; x += 22) { f('#e0b13b', x, 250, 10, 4); f('#3b7fd8', x + 4, 256, 10, 4); f('#2f9e6a', x, 262, 10, 4); }

  // bed: footboard (left), mattress + blanket, sheet, pillows, headboard (right)
  f('rgba(0,0,0,0.25)', 0, 232, 300, 22);
  f(W.dark, 0, 196, 26, 66); f(W.wood, 2, 198, 22, 62); f(W.light, 2, 198, 22, 3); ell(c, 14, 192, 7, 7, W.light); ell(c, 13, 190, 3, 3, W.hi);
  f(W.mid, 22, 238, 246, 16); f(W.dark, 22, 252, 246, 3); f(W.light, 22, 238, 246, 2);
  f('#46688a', 26, 196, 220, 44); f('#5a7ea2', 26, 196, 220, 6); f('#34506e', 26, 230, 220, 10);
  for (let i = 0; i < 9; i++) f('#34506e', 36 + i * 22, 204 + (i % 3) * 8, 14, 2);
  f('#e8e4d8', 124, 184, 130, 14); f('#c8c4b8', 124, 196, 130, 2); for (let i = 0; i < 5; i++) f('#a8a498', 130 + i * 24, 188 + (i % 2) * 4, 18, 1);
  f('#4a6a88', 190, 164, 62, 22); f('#6a88a6', 190, 164, 62, 4);
  f('#c23b3b', 252, 174, 22, 12); f('#e0584e', 252, 174, 22, 3);
  f(W.dark, 262, 154, 12, 90); f(W.wood, 264, 156, 8, 86); ell(c, 268, 150, 6, 6, W.light); ell(c, 267, 148, 2, 2, W.hi);
}

// ---- Boboi (Azfar Baharum): short messy black hair, thick straight brows, tan skin, grey t-shirt ----
// Stylised from a photo the player supplied: the features are exaggerated into 16-bit pixel art.
const SKIN = ['#d9a273', '#b57a50'];
const HAIR = ['#14121a', '#3a3548'];
const SHIRT = ['#9aa0aa', '#7a808a'];
const INK = '#2a1a14';

function drawBoboi(c, mood) {
  const f = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const [sk, sh] = SKIN;
  // t-shirt (broad shoulders), neck, collar
  f(SHIRT[0], 5, 41, 30, 11); f(SHIRT[0], 9, 38, 22, 4); f(SHIRT[1], 27, 41, 8, 11); f(SHIRT[1], 12, 44, 1, 8);
  f(sk, 16, 34, 8, 6); f(sh, 16, 37, 8, 3); ell(c, 20, 40, 6, 3, sk); f(SHIRT[1], 14, 41, 12, 1);
  // ears + face (squarish jaw)
  f(sk, 9, 24, 2, 5); f(sh, 9, 26, 1, 2); f(sk, 30, 24, 2, 5);
  ell(c, 20, 24, 10, 11, sk); f(sk, 10, 26, 20, 9); f(sk, 12, 35, 16, 2); f(sh, 26, 28, 4, 7); f(sh, 12, 36, 16, 1);
  // messy, swept-up hair: cap, spikes on top, side hair, jagged fringe
  ell(c, 20, 13, 12, 8, HAIR[0]);
  for (const [x, y, w, h] of [[10, 5, 3, 5], [14, 3, 3, 6], [18, 1, 3, 7], [22, 2, 3, 6], [26, 4, 3, 5], [29, 7, 2, 4]]) f(HAIR[0], x, y, w, h);
  f(HAIR[0], 8, 14, 3, 9); f(HAIR[0], 29, 14, 3, 9); f(HAIR[0], 10, 14, 20, 4);
  for (const [x, w] of [[11, 2], [14, 3], [19, 2], [23, 3], [27, 2]]) f(HAIR[0], x, 18, w, 1);
  f(HAIR[0], 15, 19, 2, 1); f(HAIR[0], 24, 19, 2, 1);
  for (const [x, y] of [[13, 5], [19, 3], [24, 6], [12, 11], [26, 12]]) f(HAIR[1], x, y, 2, 1);
  // eyebrows (thick, straight)
  if (mood === 'worried') { for (const [x, y] of [[11, 22], [12, 22], [13, 21], [14, 21], [15, 20], [16, 20], [29, 22], [28, 22], [27, 21], [26, 21], [25, 20], [24, 20]]) { f(HAIR[0], x, y); f(HAIR[0], x, y - 1); } }
  else if (mood === 'shocked') { f(HAIR[0], 11, 19, 7, 2); f(HAIR[0], 23, 19, 7, 2); }
  else { f(HAIR[0], 11, 21, 7, 2); f(HAIR[0], 23, 21, 7, 2); f(HAIR[0], 17, 22); f(HAIR[0], 23, 22); }
  // eyes
  const eye = (cx) => {
    if (mood === 'happy') { for (const [dx, dy] of [[-2, 2], [-1, 1], [0, 1], [1, 1], [2, 2]]) f(INK, cx + dx, 24 + dy - 1 + 1); }
    else if (mood === 'shocked') { f('#f4efe0', cx - 2, 23, 5, 5); f(INK, cx - 1, 24, 3, 3); f('#ffffff', cx - 1, 24); }
    else if (mood === 'sleepy') { f('#f4efe0', cx - 2, 25, 5, 2); f('#2a1a14', cx - 1, 25, 3, 2); f(sh, cx - 2, 24, 5, 1); f(INK, cx - 3, 24, 7, 1); }
    else { f('#f4efe0', cx - 2, 24, 5, 3); f('#2a1a14', cx - 1, 24, 3, 3); f('#ffffff', cx, 24); f(INK, cx - 3, 23, 7, 1); }
  };
  eye(14); eye(26);
  // nose + mouth
  f('#e8b88a', 20, 25, 1, 4); f(sh, 18, 29, 5, 1); f('#7a4a30', 18, 30, 2, 1); f('#7a4a30', 21, 30, 2, 1);
  const M = '#5a1a1a';
  if (mood === 'happy') { f(M, 14, 33, 12, 3); f('#ffffff', 15, 33, 10, 1); f('#e0606a', 18, 35, 4, 1); }
  else if (mood === 'worried') { f('#8a4a42', 17, 34, 6, 1); f('#8a4a42', 16, 35); f('#8a4a42', 23, 35); }
  else if (mood === 'shocked') { f(M, 18, 33, 5, 5); f('#e0606a', 19, 36, 3, 1); }
  else { f('#8a4a42', 16, 34, 9, 1); f('#c98070', 17, 35, 7, 2); f('#a05a52', 17, 37, 7, 1); }
}

/** 1 px dark outline round every opaque pixel (the canvas has a 1 px empty margin). */
function outline(canvas) {
  const w = canvas.width, h = canvas.height, ctx = canvas.getContext('2d');
  const d = ctx.getImageData(0, 0, w, h).data;
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  ctx.fillStyle = '#2a1a24';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (a(x, y) === 0 && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) ctx.fillRect(x, y, 1, 1);
  }
}

/** Portrait canvases per speaker id, then per mood: { boboi: { neutral: canvas, ... }, nenek: { kind: canvas, ... } }. */
export function makePortraits() {
  const sets = { boboi: [drawBoboi, MOODS], nenek: [drawNenek, NENEK_MOODS] };
  const out = {};
  for (const [who, [draw, moods]] of Object.entries(sets)) {
    out[who] = {};
    for (const mood of moods) {
      const cv = document.createElement('canvas');
      cv.width = PORTRAIT.w; cv.height = PORTRAIT.h;
      const c = cv.getContext('2d');
      c.save(); c.translate(0, 4); draw(c, mood); c.restore(); // 4 px of headroom for the hair
      outline(cv);
      out[who][mood] = cv;
    }
  }
  return out;
}
