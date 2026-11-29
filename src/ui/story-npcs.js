// NPC portraits (lane C): the Iron Sentinel (guard) and the Grumpy Old Man, 64x84, drawn in code in the same
// shaded style as Azfar's (story-azfar.js). Picked by the team from three options each. Moods: neutral, happy, angry.
export const NPC = Object.freeze({ w: 64, h: 84 });
export const NPC_MOODS = Object.freeze(['neutral', 'happy', 'angry']);
const INK = '#1a1018';
function poly(c, pts, col, dither = false) {
  c.fillStyle = col; let a0 = 1e9, b0 = -1e9; for (const p of pts) { a0 = Math.min(a0, p[1]); b0 = Math.max(b0, p[1]); }
  for (let y = Math.floor(a0); y <= Math.ceil(b0); y++) {
    const yy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= yy && y2 > yy) || (y2 <= yy && y1 > yy)) xs.push(x1 + ((yy - y1) * (x2 - x1)) / (y2 - y1)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (!dither) { if (b > a) c.fillRect(a, y, b - a, 1); } else for (let x = a; x < b; x++) if (((x + y) & 1) === 0) c.fillRect(x, y, 1, 1);
    }
  }
}
const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry || 1))); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); } };

function person(c, mood, o) {
  const f = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const P = (pts, col, d) => poly(c, pts, col, d);
  const [base, light, shade, deep] = o.skin;
  // ---- outfit ----
  const body = [[2, 84], [5, 69], [15, 62], [25, 60], [39, 60], [49, 62], [59, 69], [62, 84]];
  const rightShade = [[40, 61], [49, 62], [59, 69], [62, 84], [44, 84], [43, 70]];
  const leftLight = [[8, 70], [16, 64], [24, 62], [22, 74], [12, 84], [4, 84]];
  if (o.outfit === 'cuirass') {
    P(body, '#c8963c'); P(rightShade, '#8a5a20'); P(leftLight, '#f0c868', true);
    f('#a8762a', 31, 64, 2, 20); f('#a8762a', 22, 72, 20, 2); f('#a8762a', 24, 78, 16, 2);
    P([[2, 84], [5, 69], [14, 64], [16, 72], [12, 84]], '#c23b3b'); P([[62, 84], [59, 69], [50, 64], [48, 72], [52, 84]], '#8a2a2a');
  } else if (o.outfit === 'tabard') {
    P(body, '#6a5238'); P([[26, 61], [38, 61], [40, 84], [24, 84]], '#3f7a4a'); P([[34, 61], [38, 61], [40, 84], [35, 84]], '#2f5a38');
    f('#f4efe0', 31, 66, 2, 12); f('#f4efe0', 27, 71, 10, 2); f('#4a3220', 24, 80, 16, 3);
  } else if (o.outfit === 'plate') {
    P(body, '#8a8f9c'); P(rightShade, '#5a5f6c'); P(leftLight, '#c8ccd6', true);
    ell(c, 10, 70, 9, 6, '#a0a5b2'); ell(c, 54, 70, 9, 6, '#6a6f7c'); f('#2a2d38', 30, 64, 4, 20);
    for (const [x, y] of [[12, 68], [52, 68], [26, 76], [38, 76]]) f('#e0e4ee', x, y, 2, 2);
  } else if (o.outfit === 'robe') {
    P(body, '#7a5238'); P(rightShade, '#563820'); P(leftLight, '#a07048', true);
    P([[26, 60], [38, 60], [34, 72]], deep); f('#d8c8a0', 24, 76, 16, 3); f('#d8c8a0', 30, 79, 2, 5);
  } else if (o.outfit === 'suspenders') {
    P(body, '#efe8d8'); P(rightShade, '#c8c0ac'); f('#6a4226', 18, 64, 4, 20); f('#6a4226', 42, 64, 4, 20); f('#e0b13b', 19, 70, 2, 2); f('#e0b13b', 43, 70, 2, 2);
    P([[24, 60], [40, 60], [34, 68]], '#c8c0ac');
  } else if (o.outfit === 'overalls') {
    P(body, '#e8d8b0'); P([[16, 68], [48, 68], [50, 84], [14, 84]], '#4a6a9a'); P([[40, 68], [48, 68], [50, 84], [44, 84]], '#34507a');
    f('#4a6a9a', 18, 62, 4, 8); f('#4a6a9a', 42, 62, 4, 8); f('#e0b13b', 19, 68, 3, 3); f('#e0b13b', 42, 68, 3, 3);
  }
  // ---- neck and face ----
  P([[25, 50], [40, 50], [41, 63], [24, 63]], base); P([[25, 52], [40, 52], [40, 58], [31, 60], [25, 57]], shade);
  const face = [[18, 27], [21, 20], [30, 17], [41, 19], [46, 26], [47, 36], [46, 45], [42, 52], [36, 57], [28, 57], [22, 50], [19, 40]];
  if (o.bald) P([[19, 30], [21, 17], [28, 9], [38, 9], [45, 17], [47, 30]], base);
  P(face, base); P([[41, 20], [46, 26], [47, 36], [46, 45], [42, 52], [37, 56], [39, 44], [40, 32]], shade); P([[23, 22], [34, 20], [36, 27], [25, 28]], light, true);
  if (o.bald) P([[24, 12], [32, 9], [36, 14], [28, 18]], light, true);
  ell(c, 17, 38, 2, 4, base); f(shade, 17, 38, 1, 3);
  if (o.cheek) P([[21, 43], [27, 41], [30, 48], [24, 49]], light, true);
  // ---- brows and eyes ----
  const bt = o.browThick || 2, bc = o.brow;
  if (mood === 'angry') { P([[21, 29], [31, 33], [31, 33 + bt], [21, 31 + bt]], bc); P([[34, 33], [44, 29], [44, 31 + bt], [34, 33 + bt]], bc); }
  else { P([[21, 31], [30, 30], [31, 30 + bt], [21, 31 + bt]], bc); P([[35, 30], [43, 31], [43, 31 + bt], [35, 30 + bt]], bc); }
  if (!o.visorEyes) {
    if (mood === 'happy') { for (const [x, y] of [[23, 39], [24, 38], [25, 37], [26, 37], [27, 37], [28, 37], [29, 38], [30, 38], [31, 39], [37, 39], [38, 38], [39, 37], [40, 37], [41, 37], [42, 38], [43, 39]]) f(INK, x, y); }
    else {
      const sq = mood === 'angry' ? 1 : 2;
      ell(c, 27, 38, 4, sq, '#e8dccc'); ell(c, 28, 38, 2, sq, o.iris || '#3a2418'); f(INK, 28, 38); f(shade, 22, 36, 10, 1);
      ell(c, 40, 38, 3, sq, '#e8dccc'); ell(c, 40, 38, 2, sq, o.iris || '#3a2418'); f(INK, 40, 38); f(shade, 37, 36, 7, 1);
    }
  }
  if (o.age) { f(deep, 22, 25, 12, 1); f(deep, 24, 27, 9, 1); f(deep, 39, 26, 5, 1); f(deep, 21, 42, 3, 1); f(deep, 44, 42, 3, 1); f(deep, 24, 41, 5, 1); }
  P([[33, 37], [35, 37], [36, 44], [33, 45]], light, true); ell(c, 35, 45, 3, 2, light); f(deep, 32, 47, 2, 1); f(deep, 37, 47, 2, 1);
  // ---- mouth ----
  const M = '#3a1010';
  if (!o.beardFull) {
    if (mood === 'happy') { P([[28, 52], [41, 52], [39, 56], [30, 56]], M); f('#f4efe0', 29, 52, 11, 2); }
    else if (mood === 'angry') { f('#6a2a2a', 29, 54, 10, 1); f('#6a2a2a', 28, 55); f('#6a2a2a', 39, 55); }
    else { f('#7a3a32', 29, 53, 10, 1); f('#c07468', 30, 54, 8, 1); }
  }
  // ---- beard, moustache, stubble ----
  if (o.beardFull) {
    P([[19, 38], [21, 50], [27, 62], [38, 66], [45, 58], [47, 48], [47, 38], [43, 45], [35, 47], [27, 45]], o.beardCol); P([[24, 48], [30, 60], [38, 64], [34, 54]], o.beardLight, true);
    if (mood === 'happy') { P([[29, 52], [40, 52], [38, 55], [31, 55]], M); f('#f4efe0', 30, 52, 8, 1); } else if (mood === 'angry') f('#3a2a20', 29, 54, 10, 1); else f('#7a3a32', 30, 53, 8, 1);
  }
  if (o.mustache) P([[26, 49], [34, 47], [43, 49], [41, 54], [34, 51], [28, 54]], o.beardCol);
  if (o.stubble) P([[20, 42], [26, 52], [36, 58], [44, 50], [46, 42], [40, 48], [32, 50], [26, 47]], o.beardCol, true);
  if (o.hairSides) { P([[16, 32], [15, 22], [19, 16], [21, 24], [20, 36]], o.hairSides); P([[48, 32], [49, 22], [45, 16], [43, 24], [44, 36]], o.hairSides, true); }
  // ---- headgear ----
  const g = o.gear;
  if (g === 'hoplite') {
    P([[15, 36], [14, 22], [20, 10], [32, 6], [44, 10], [50, 22], [49, 36], [45, 30], [40, 25], [24, 25], [19, 30]], '#c8963c'); P([[16, 30], [16, 20], [22, 11], [30, 8], [26, 16], [20, 26]], '#f0c868');
    P([[40, 10], [50, 22], [49, 36], [45, 30], [42, 20]], '#8a5a20'); P([[15, 36], [19, 48], [23, 52], [22, 36]], '#c8963c'); P([[49, 36], [45, 48], [41, 52], [42, 36]], '#8a5a20');
    P([[32, 25], [36, 25], [36, 41], [33, 41]], '#c8963c'); f('#f0c868', 33, 26, 1, 14);
    P([[22, 9], [28, 0], [40, 0], [47, 9], [36, 10]], '#c23b3b'); P([[36, 1], [40, 0], [47, 9], [38, 10]], '#8a2a2a'); f('#e0584e', 28, 2, 6, 1);
  } else if (g === 'kettle') {
    P([[17, 29], [18, 16], [28, 9], [38, 9], [48, 16], [49, 29]], '#8a8f9c'); P([[18, 22], [20, 14], [28, 10], [26, 16]], '#c8ccd6'); P([[40, 10], [48, 16], [49, 29], [42, 28]], '#5a5f6c');
    P([[8, 31], [24, 26], [40, 26], [56, 31], [40, 34], [24, 34]], '#6a6f7c'); P([[8, 31], [24, 26], [30, 26], [24, 29], [12, 32]], '#a0a5b2'); f('#2a2d38', 14, 32, 36, 1);
  } else if (g === 'full') {
    P([[14, 52], [14, 20], [20, 8], [32, 4], [44, 8], [50, 20], [50, 52], [41, 58], [23, 58]], '#9aa0aa'); P([[14, 30], [14, 20], [20, 8], [28, 5], [22, 14], [18, 34]], '#d0d4de'); P([[42, 8], [50, 20], [50, 52], [41, 58], [40, 30]], '#6a6f7c');
    f('#14121a', 19, 31, 26, 6); f('#14121a', 31, 37, 3, 18); f('#14121a', 24, 46, 2, 2); f('#14121a', 24, 50, 2, 2); f('#14121a', 39, 46, 2, 2); f('#14121a', 39, 50, 2, 2);
    if (mood === 'angry') { f('#ff7a2a', 22, 33, 7, 2); f('#ff7a2a', 36, 33, 7, 2); f('#ffd27a', 24, 33, 3, 1); f('#ffd27a', 38, 33, 3, 1); } else { f('#ff9a3c', 22, 33, 7, 3); f('#ff9a3c', 36, 33, 7, 3); }
    P([[30, 5], [34, 5], [34, 31], [31, 31]], '#7a8090');
  } else if (g === 'flatcap') {
    P([[17, 26], [20, 15], [32, 11], [45, 14], [48, 26], [40, 24], [24, 24]], '#6a6f7c'); P([[17, 26], [20, 15], [28, 12], [24, 20]], '#9a9fac'); P([[40, 14], [48, 26], [42, 25]], '#4a4f5c');
    P([[12, 28], [24, 24], [46, 25], [52, 29], [30, 28]], '#4a4f5c'); f('#2a2d38', 14, 28, 36, 1);
  } else if (g === 'straw') {
    ell(c, 32, 25, 27, 5, '#a88a3a'); ell(c, 32, 24, 26, 4, '#d8b860'); P([[21, 24], [23, 9], [41, 9], [43, 24]], '#d8b860'); P([[21, 24], [23, 9], [30, 9], [28, 24]], '#f0d880', true); P([[36, 10], [41, 9], [43, 24], [38, 24]], '#a88a3a');
    f('#a8421a', 22, 19, 21, 3); for (let x = 8; x < 58; x += 4) f('#a88a3a', x, 25, 1, 3);
  }
}


const GUARD = { skin: ['#d9a273', '#e8b88a', '#b57a50', '#8a5a3a'], brow: '#3a2418', outfit: 'plate', gear: 'full', visorEyes: true };
const OLDMAN = { skin: ['#dca078', '#ecb890', '#b87858', '#8a5438'], brow: '#f0f0f4', browThick: 3, outfit: 'suspenders', gear: 'flatcap', mustache: true,
  beardCol: '#f0f0f4', hairSides: '#f0f0f4', age: true, iris: '#4a6a8a' };

/** Draw one NPC portrait. @param {'guard'|'oldman'} who */
export function drawNpc(c, mood, who) { person(c, mood, who === 'guard' ? GUARD : OLDMAN); }
