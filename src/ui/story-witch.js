// The Witch's portrait (lane C): anime-style, 64x84, drawn in code in the same shaded style as Azfar's
// (story-azfar.js): big purple eyes, long dark violet hair with bangs, wide-brim tilted hat, bat pendant and orange bow.
// Moods: neutral (cool stare), happy (smirk with a fang), angry (glare).
export const WITCH = Object.freeze({ w: 64, h: 84 });
export const WITCH_MOODS = Object.freeze(['neutral', 'happy', 'angry']);

const INK = '#1a0a2a';
const SKIN = ['#f6dccc', '#fff0e6', '#e0b8a8'];
const HAIR = ['#1c1248', '#2e2078', '#5a48b0'];
const CLOAK = ['#3a2370', '#261552', '#6a3fb8'];
const ORANGE = ['#f08a24', '#ffb455', '#b8541a'];

function poly(c, pts, col, dither = false) {
  c.fillStyle = col;
  let a0 = 1e9, b0 = -1e9;
  for (const p of pts) { a0 = Math.min(a0, p[1]); b0 = Math.max(b0, p[1]); }
  for (let y = Math.floor(a0); y <= Math.ceil(b0); y++) {
    const yy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= yy && y2 > yy) || (y2 <= yy && y1 > yy)) xs.push(x1 + ((yy - y1) * (x2 - x1)) / (y2 - y1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (!dither) { if (b > a) c.fillRect(a, y, b - a, 1); } else for (let x = a; x < b; x++) if (((x + y) & 1) === 0) c.fillRect(x, y, 1, 1);
    }
  }
}
const ell = (c, cx, cy, rx, ry, col) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry || 1))); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); }
};

/** @param {CanvasRenderingContext2D} c @param {'neutral'|'happy'|'angry'} mood */
export function drawWitch(c, mood) {
  const f = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const P = (pts, col, d) => poly(c, pts, col, d);

  // long hair behind, falling past the shoulders
  P([[9, 30], [13, 18], [32, 13], [51, 18], [55, 30], [57, 54], [62, 80], [49, 74], [47, 54], [17, 54], [15, 74], [2, 80], [7, 54]], HAIR[0]);
  P([[10, 32], [13, 20], [11, 42], [7, 62], [3, 78]], HAIR[1], true);
  // dress: puffy off-shoulder sleeves and bodice
  P([[4, 84], [6, 68], [14, 60], [22, 62], [24, 70], [40, 70], [42, 62], [50, 60], [58, 68], [60, 84]], CLOAK[0]);
  P([[42, 62], [50, 60], [58, 68], [60, 84], [46, 84]], CLOAK[1]); P([[6, 68], [14, 61], [20, 66], [14, 80], [5, 84]], CLOAK[2], true);
  P([[24, 70], [40, 70], [38, 84], [26, 84]], '#2a1658');
  // bare shoulders, collarbone, neck
  P([[16, 62], [24, 57], [28, 60], [32, 64], [36, 60], [40, 57], [48, 62], [44, 67], [32, 71], [20, 67]], SKIN[0]);
  P([[27, 47], [37, 47], [38, 58], [26, 58]], SKIN[0]); P([[27, 51], [37, 51], [37, 58], [32, 60], [27, 57]], SKIN[2]);
  f(SKIN[2], 22, 61, 5, 1); f(SKIN[2], 37, 61, 5, 1);
  // choker, bat pendant with an orange gem, orange bow
  f(INK, 27, 53, 11, 1); f(INK, 28, 54, 9, 1);
  P([[26, 56], [32, 58], [38, 56], [36, 62], [32, 60], [28, 62]], INK); ell(c, 32, 58, 1, 1, ORANGE[0]); f(ORANGE[1], 32, 57);
  P([[32, 70], [23, 66], [22, 74]], ORANGE[0]); P([[32, 70], [41, 66], [42, 74]], ORANGE[2]); f(ORANGE[1], 25, 68, 3, 1);
  ell(c, 32, 70, 2, 2, ORANGE[1]); P([[30, 72], [27, 82], [31, 79]], ORANGE[0]); P([[34, 72], [37, 82], [33, 79]], ORANGE[2]);
  // face: soft oval, pointed chin
  P([[20, 27], [22, 23], [32, 21], [42, 23], [44, 27], [44, 38], [42, 46], [37, 52], [32, 55], [27, 52], [22, 46], [20, 38]], SKIN[0]);
  P([[40, 25], [44, 29], [44, 38], [42, 46], [37, 52], [34, 54], [38, 44], [40, 35]], SKIN[2]);
  ell(c, 24, 44, 3, 1, '#ffb0c0'); ell(c, 41, 44, 3, 1, '#ffb0c0');
  // eyes: big, purple, glossy, with a heavy lash line
  const eye = (cx, flip) => {
    const s = flip ? -1 : 1;
    if (mood === 'happy') { for (const [dx, dy] of [[-3, 1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [3, 1]]) f(INK, cx + dx, 39 + dy, 1, 2); f(INK, cx + 4 * s, 38, 1, 2); return; }
    const ry = mood === 'angry' ? 4 : 5;
    ell(c, cx, 39, 4, ry, '#f4ecff'); ell(c, cx, 39, 3, ry, '#7a4ad0'); ell(c, cx, 38 - (5 - ry), 3, Math.max(2, ry - 2), '#3a1a80'); ell(c, cx, 42, 2, 1, '#c8a0ff');
    f(INK, cx, 38, 1, 3); f('#ffffff', cx - 2, 36, 2, 2); f('#f4ecff', cx + 1, 41);
    f(INK, cx - 4, 33 + (5 - ry), 9, 2); f(INK, cx + 4 * s, 34, 1, 2); f(INK, cx + 5 * s, 33, 1, 1);
  };
  eye(26, false); eye(38, true);
  if (mood === 'angry') { P([[21, 31], [31, 34], [31, 35], [21, 32]], INK); P([[34, 34], [43, 31], [43, 32], [34, 35]], INK); }
  f(SKIN[2], 32, 46); f(SKIN[2], 32, 47);
  if (mood === 'happy') { P([[29, 49], [36, 49], [34, 53], [31, 53]], '#8a2a4a'); f('#ffffff', 30, 49, 6, 1); f('#e0708a', 32, 52, 2, 1); }
  else if (mood === 'angry') { f('#a8405a', 29, 51, 7, 1); f('#a8405a', 28, 52); f('#a8405a', 36, 52); }
  else { f('#c8607a', 30, 51, 5, 1); f('#e08aa0', 31, 52, 3, 1); }
  // fringe swept to both sides, long side locks over the shoulders
  P([[19, 31], [20, 22], [32, 19], [44, 22], [45, 31], [42, 34], [40, 28], [35, 35], [32, 27], [27, 36], [24, 30], [21, 36]], HAIR[0]);
  P([[19, 30], [17, 54], [12, 76], [24, 68], [25, 50], [23, 36]], HAIR[0]); P([[45, 30], [47, 54], [52, 76], [40, 68], [39, 50], [41, 36]], HAIR[0]);
  f(HAIR[2], 18, 42, 1, 10); f(HAIR[2], 15, 58, 1, 9); f(HAIR[1], 47, 44, 1, 12); f(HAIR[2], 25, 24, 4, 1); f(HAIR[2], 37, 24, 3, 1); f(HAIR[2], 30, 30, 1, 3);
  // wide-brim hat, brim tilted up to the right, crown bent at the tip
  P([[1, 32], [8, 26], [26, 22], [46, 19], [63, 20], [58, 26], [44, 28], [28, 31], [12, 35]], CLOAK[1]);
  P([[1, 31], [8, 25], [26, 21], [46, 18], [63, 19], [56, 24], [42, 26], [26, 29], [11, 32]], CLOAK[0]);
  P([[6, 28], [20, 23], [34, 21], [20, 26]], CLOAK[2], true); f('#150a30', 3, 33, 8, 1);
  P([[16, 25], [20, 13], [28, 6], [38, 3], [46, 4], [53, 8], [60, 13], [52, 12], [48, 11], [49, 21]], CLOAK[0]);
  P([[16, 25], [20, 13], [27, 7], [26, 22]], CLOAK[2], true); P([[44, 6], [53, 8], [49, 21], [45, 21]], CLOAK[1]);
  P([[16, 20], [49, 15], [50, 21], [17, 26]], '#7a3fc0'); P([[16, 20], [28, 18], [28, 24], [17, 26]], '#a070e8');
  P([[36, 17], [49, 15], [50, 21], [37, 23]], '#5a2a98'); f('#c8a0ff', 20, 21, 7, 1); f('#5a2a98', 31, 18, 1, 6); f('#5a2a98', 34, 17, 1, 6);
}
