// The Witch's portrait (lane C): anime-style, 64x84, drawn in code in the same shaded style as Azfar's
// (story-azfar.js): big purple eyes, long dark violet hair with bangs, wide-brim hat with an orange flower, bat pendant and orange bow.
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
  P([[10, 28], [14, 16], [32, 12], [50, 16], [54, 28], [56, 52], [61, 78], [48, 72], [46, 52], [18, 52], [16, 72], [3, 78], [8, 52]], HAIR[0]);
  P([[10, 30], [14, 18], [12, 40], [8, 60], [4, 76]], HAIR[1], true);
  // dress with puffy off-shoulder sleeves
  P([[6, 84], [8, 66], [18, 58], [26, 62], [32, 66], [38, 62], [46, 58], [56, 66], [58, 84]], CLOAK[0]);
  P([[40, 62], [46, 58], [56, 66], [58, 84], [44, 84]], CLOAK[1]); P([[8, 68], [18, 60], [22, 70], [14, 84], [6, 84]], CLOAK[2], true);
  // chest + neck
  P([[22, 58], [28, 62], [32, 66], [36, 62], [42, 58], [40, 54], [24, 54]], SKIN[0]); P([[27, 48], [37, 48], [38, 58], [26, 58]], SKIN[0]);
  P([[27, 52], [37, 52], [37, 58], [32, 60], [27, 57]], SKIN[2]);
  // choker, bat pendant, orange bow
  f(INK, 28, 54, 9, 1); P([[28, 56], [32, 58], [36, 56], [35, 61], [32, 59], [29, 61]], INK); f(ORANGE[0], 32, 57, 1, 2);
  P([[32, 69], [24, 65], [24, 73]], ORANGE[0]); P([[32, 69], [40, 65], [40, 73]], ORANGE[2]); f(ORANGE[1], 26, 67, 3, 1);
  ell(c, 32, 69, 2, 2, ORANGE[1]); P([[30, 71], [28, 80], [31, 78]], ORANGE[0]); P([[34, 71], [36, 80], [33, 78]], ORANGE[2]);
  // face: soft oval with a pointed chin
  P([[20, 26], [22, 22], [32, 20], [42, 22], [44, 26], [44, 37], [42, 46], [37, 52], [32, 55], [27, 52], [22, 46], [20, 37]], SKIN[0]);
  P([[40, 24], [44, 28], [44, 37], [42, 46], [37, 52], [34, 54], [38, 44], [40, 34]], SKIN[2]);
  ell(c, 24, 43, 3, 1, '#ffb0c0'); ell(c, 41, 43, 3, 1, '#ffb0c0');
  // eyes: large, purple, glossy
  const eye = (cx, flip) => {
    const s = flip ? -1 : 1;
    if (mood === 'happy') { for (const [dx, dy] of [[-3, 1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [3, 1]]) f(INK, cx + dx, 37 + dy); f(INK, cx + 4 * s, 36); return; }
    const ry = mood === 'angry' ? 3 : 4;
    ell(c, cx, 37, 4, ry + 1, '#f4ecff'); ell(c, cx, 37, 3, ry, '#8a5ad8'); ell(c, cx, 36, 3, Math.max(1, ry - 2), '#3a1a80'); ell(c, cx, 39, 2, 1, '#d8b8ff');
    f(INK, cx, 36, 1, 3); f('#ffffff', cx - 2, 35, 2, 2); f('#f4ecff', cx + 1, 39);
    f(INK, cx - 4, 32 + (mood === 'angry' ? 1 : 0), 9, 1); f(INK, cx + 4 * s, 33, 1, 1); f(INK, cx + 5 * s, 32, 1, 1);
  };
  eye(26, false); eye(38, true);
  if (mood === 'angry') { P([[21, 29], [31, 32], [31, 33], [21, 30]], INK); P([[34, 32], [43, 29], [43, 30], [34, 33]], INK); }
  else { P([[22, 30], [30, 29], [30, 30], [22, 31]], HAIR[0]); P([[34, 29], [42, 30], [42, 31], [34, 30]], HAIR[0]); }
  // nose, mouth
  f(SKIN[2], 32, 44); f(SKIN[2], 32, 45);
  if (mood === 'happy') { P([[29, 47], [36, 47], [34, 51], [31, 51]], '#8a2a4a'); f('#ffffff', 30, 47, 6, 1); f('#e0708a', 32, 50, 2, 1); }
  else if (mood === 'angry') { f('#a8405a', 29, 49, 7, 1); f('#a8405a', 28, 50); f('#a8405a', 36, 50); }
  else { f('#c8607a', 30, 49, 5, 1); f('#e08aa0', 31, 50, 3, 1); }
  // bangs with a centre part, and side locks over the shoulders
  P([[19, 30], [20, 20], [32, 16], [44, 20], [45, 30], [42, 24], [38, 32], [33, 24], [29, 33], [25, 26]], HAIR[0]);
  P([[19, 30], [17, 52], [12, 72], [23, 66], [25, 48], [23, 34]], HAIR[0]); P([[45, 30], [47, 52], [52, 72], [41, 66], [39, 48], [41, 34]], HAIR[0]);
  f(HAIR[2], 18, 40, 1, 10); f(HAIR[2], 16, 56, 1, 8); f(HAIR[1], 47, 42, 1, 12); f(HAIR[2], 24, 22, 4, 1); f(HAIR[2], 36, 22, 3, 1);
  // wide-brim hat: bent crown, purple band, orange flower and leaves
  P([[3, 27], [10, 21], [30, 17], [52, 17], [62, 22], [56, 27], [34, 29], [14, 30]], CLOAK[1]);
  P([[3, 26], [10, 20], [30, 16], [52, 16], [62, 21], [54, 24], [32, 26], [12, 27]], CLOAK[0]); P([[8, 22], [20, 18], [30, 17], [16, 22]], CLOAK[2], true);
  P([[18, 18], [22, 8], [32, 3], [42, 4], [50, 8], [55, 13], [47, 11], [44, 14], [46, 20]], CLOAK[0]);
  P([[18, 18], [22, 8], [28, 4], [26, 18]], CLOAK[2], true); P([[42, 6], [50, 8], [46, 20], [43, 20]], CLOAK[1]);
  P([[18, 14], [46, 14], [47, 19], [17, 19]], '#7a3fc0'); P([[18, 14], [28, 14], [27, 19], [17, 19]], '#a070e8'); f('#5a2a98', 38, 15, 8, 3);
  P([[7, 12], [12, 6], [14, 14], [10, 16]], '#8ab83a'); P([[9, 12], [12, 8], [12, 14]], '#5a8a2a'); P([[15, 14], [20, 10], [19, 17]], '#8ab83a');
  for (const [dx, dy, col] of [[0, -4, ORANGE[1]], [-4, -1, ORANGE[0]], [4, -1, ORANGE[0]], [-3, 4, ORANGE[2]], [3, 4, ORANGE[2]]]) { ell(c, 12 + dx, 19 + dy, 2, 2, col); }
  ell(c, 12, 19, 2, 2, '#ffe08a'); f(ORANGE[2], 12, 19);
  P([[12, 20], [4, 22], [8, 26]], ORANGE[0]); P([[12, 20], [20, 22], [16, 26]], ORANGE[2]); // lower petals fanning out over the brim
  f('#2a1450', 3, 28, 58, 1); f('#c89a98', 22, 28, 22, 1); // brim shadow on the forehead
}
