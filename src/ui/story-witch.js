// The Witch's portrait (lane C): anime-style, 64x84, drawn in code in the same shaded style as Azfar's
// (story-azfar.js): big glowing eyes, long violet hair with bangs, pointed hat, high cloak with a gem brooch.
// Moods: neutral (cool stare), happy (smirk with a fang), angry (glare).
export const WITCH = Object.freeze({ w: 64, h: 84 });
export const WITCH_MOODS = Object.freeze(['neutral', 'happy', 'angry']);

const INK = '#1a0a2a';
const SKIN = ['#f6dccc', '#fff0e6', '#e0b8a8'];
const HAIR = ['#2a1450', '#4a2a80', '#7a4ab8'];
const CLOAK = ['#3b2370', '#2a1850', '#5a3aa0'];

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

  // hair behind: long, falling past the shoulders
  P([[12, 30], [12, 18], [20, 9], [32, 6], [44, 9], [52, 18], [52, 30], [55, 52], [60, 72], [47, 66], [45, 50], [19, 50], [17, 66], [4, 72], [9, 52]], HAIR[0]);
  P([[12, 30], [12, 20], [18, 12], [14, 36], [10, 54], [6, 68]], HAIR[1], true);
  // cloak, high collar, inner dress, gem brooch
  P([[2, 84], [6, 68], [16, 62], [26, 60], [38, 60], [48, 62], [58, 68], [62, 84]], CLOAK[0]);
  P([[40, 61], [48, 62], [58, 68], [62, 84], [44, 84], [43, 70]], CLOAK[1]); P([[8, 70], [16, 64], [24, 62], [20, 76], [12, 84], [4, 84]], CLOAK[2], true);
  P([[26, 62], [38, 62], [36, 84], [28, 84]], '#14101e'); P([[18, 56], [27, 52], [30, 66], [21, 67]], CLOAK[1]); P([[46, 56], [37, 52], [34, 66], [43, 67]], '#1d1040');
  P([[18, 56], [22, 54], [24, 62], [20, 64]], CLOAK[2]);
  ell(c, 32, 68, 3, 3, '#ff4fd0'); ell(c, 32, 68, 1, 1, '#ffd0f4'); f('#ffd34d', 28, 66, 1, 5); f('#ffd34d', 36, 66, 1, 5);
  // neck + face (narrow, pointed chin)
  P([[28, 48], [36, 48], [37, 62], [27, 62]], SKIN[0]); P([[28, 52], [36, 52], [36, 58], [32, 60], [28, 57]], SKIN[2]);
  P([[20, 26], [22, 20], [32, 18], [42, 20], [44, 26], [44, 36], [42, 45], [37, 52], [32, 55], [27, 52], [22, 45], [20, 36]], SKIN[0]);
  P([[40, 22], [44, 26], [44, 36], [42, 45], [37, 52], [34, 54], [38, 44], [40, 32]], SKIN[2]); P([[23, 24], [32, 21], [31, 28], [24, 30]], SKIN[1], true);
  ell(c, 24, 42, 3, 1, '#ffb0c0'); ell(c, 41, 42, 3, 1, '#ffb0c0');
  // eyes: tall, glowing, with highlights and a lash flick
  const eye = (cx, flip) => {
    const s = flip ? -1 : 1;
    if (mood === 'happy') { for (const [dx, dy] of [[-3, 1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [3, 1]]) f(INK, cx + dx, 36 + dy); f(INK, cx + 4 * s, 35); return; }
    const ry = mood === 'angry' ? 4 : 5;
    ell(c, cx, 36, 4, ry, '#ffffff'); ell(c, cx, 37, 3, ry - 1, '#d03ad0'); ell(c, cx, 33 + ry - 2, 3, 2, '#7a1a8a'); ell(c, cx, 40, 2, 1, '#ff8aff');
    f(INK, cx, 36, 1, 3); f('#ffffff', cx - 2, 34, 2, 2); f('#ffe0ff', cx + 1, 39);
    f(INK, cx - 4, 31 + (ry === 4 ? 1 : 0), 9, 1); f(INK, cx + 4 * s, 32, 1, 1); f(INK, cx + 5 * s, 31, 1, 1);   // upper lash and outer flick
    if (mood === 'angry') P([[cx - 4, 30], [cx + 4, 30], [cx + 4 * s, 34 + (flip ? 0 : 0)], [cx - 4 * s, 32]], HAIR[0]);
  };
  eye(27, false); eye(38, true);
  // brows
  if (mood === 'angry') { P([[22, 29], [31, 32], [31, 33], [22, 30]], INK); P([[34, 32], [43, 29], [43, 30], [34, 33]], INK); }
  else { P([[23, 29], [31, 28], [31, 29], [23, 30]], HAIR[0]); P([[34, 28], [42, 29], [42, 30], [34, 29]], HAIR[0]); }
  // nose, mouth
  f(SKIN[2], 32, 43); f(SKIN[2], 33, 44);
  if (mood === 'happy') { P([[29, 46], [37, 46], [35, 50], [31, 50]], '#7a1a3a'); f('#ffffff', 30, 46, 7, 1); f('#ffffff', 36, 47, 1, 2); f('#ff6a8a', 32, 49, 3, 1); }
  else if (mood === 'angry') { f('#b04a6a', 29, 48, 8, 1); f('#b04a6a', 28, 49); f('#b04a6a', 37, 49); }
  else { f('#d05a7a', 30, 47, 5, 1); f('#e08aa0', 31, 48, 3, 1); }
  // bangs and side locks
  P([[19, 27], [21, 17], [32, 14], [43, 17], [45, 27], [41, 21], [37, 29], [33, 21], [29, 30], [25, 22]], HAIR[0]);
  P([[19, 30], [17, 48], [21, 64], [24, 44]], HAIR[0]); P([[45, 30], [47, 48], [43, 64], [40, 44]], HAIR[0]);
  P([[21, 19], [30, 15], [27, 20]], HAIR[2]); f(HAIR[2], 18, 40, 1, 8); f(HAIR[2], 20, 54, 1, 6); f(HAIR[1], 46, 42, 1, 10);
  // pointed hat with a bent tip, band and star
  ell(c, 32, 16, 27, 5, CLOAK[1]); ell(c, 32, 15, 26, 4, CLOAK[0]); P([[8, 16], [18, 12], [26, 12], [12, 18]], CLOAK[2], true);
  P([[19, 15], [24, 3], [32, 0], [40, 3], [45, 15]], CLOAK[0]); P([[19, 15], [24, 3], [28, 1], [25, 15]], CLOAK[2]); P([[38, 3], [45, 15], [42, 15]], CLOAK[1]);
  P([[40, 3], [47, 1], [51, 4], [44, 5]], CLOAK[0]);
  P([[19, 11], [45, 11], [46, 15], [18, 15]], '#ff4fd0'); P([[19, 11], [28, 11], [27, 15], [18, 15]], '#ff9ae8'); f('#ffd34d', 30, 10, 5, 6); f(CLOAK[1], 31, 11, 3, 4);
  f('#ffd34d', 9, 17); f('#ffd34d', 8, 16); f('#ffd34d', 10, 16); f('#ffd34d', 9, 15); f('#ffd34d', 9, 18); // small star on the brim
}
