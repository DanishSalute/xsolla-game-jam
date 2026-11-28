// Azfar "Boboi" Baharum's portrait (lane C): a detailed semi-realistic pixel portrait, 64x84, drawn in code.
// Shaded 3/4 face with layered skin tones, swept-up messy black hair with sheen, plain grey t-shirt.
// Stylised from a photo the player supplied; the shading style follows a pixel-art reference they chose.
export const AZFAR = Object.freeze({ w: 64, h: 84 });

const INK = '#1a1018';
const SK = { base: '#d9a273', light: '#e8b88a', shade: '#b57a50', deep: '#8a5a3a' };
const HAIR = '#14121a';

const TEE = { base: '#9aa0aa', shade: '#7a808a', light: '#b8bec8' };

function poly(c, pts, col, dither = false) {
  c.fillStyle = col;
  let minY = Infinity, maxY = -Infinity;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    const yy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= yy && y2 > yy) || (y2 <= yy && y1 > yy)) xs.push(x1 + ((yy - y1) * (x2 - x1)) / (y2 - y1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (!dither) { if (b > a) c.fillRect(a, y, b - a, 1); }
      else for (let x = a; x < b; x++) if (((x + y) & 1) === 0) c.fillRect(x, y, 1, 1);
    }
  }
}

const ell = (c, cx, cy, rx, ry, col) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry || 1))); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); }
};

/** moods: neutral | sleepy | happy | worried | shocked */
export function drawAzfar(c, mood) {
  const f = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const P = (pts, col, d) => poly(c, pts, col, d);

  // ---- plain grey t-shirt ----
  P([[2, 84], [4, 70], [14, 63], [25, 60], [39, 60], [50, 63], [60, 70], [62, 84]], TEE.base);
  P([[40, 61], [50, 63], [60, 70], [62, 84], [42, 84], [43, 70]], TEE.shade);
  P([[40, 62], [47, 64], [48, 72], [44, 84], [41, 84]], TEE.shade, true);
  P([[6, 72], [14, 65], [22, 63], [20, 72], [12, 84], [4, 84]], TEE.light, true);
  P([[4, 70], [14, 63], [15, 66], [6, 73]], TEE.light);
  P([[18, 74], [24, 70], [26, 84], [14, 84]], TEE.shade, true);
  P([[30, 72], [35, 70], [36, 84], [31, 84]], TEE.shade, true);

  // ---- neck ----
  P([[25, 50], [40, 50], [41, 63], [24, 63]], SK.base);
  P([[25, 52], [40, 52], [40, 58], [31, 60], [25, 57]], SK.shade);
  P([[26, 55], [39, 55], [38, 59], [31, 60]], SK.deep, true);
  P([[22, 56], [42, 56], [41, 62], [37, 67], [27, 67], [23, 62]], TEE.shade);   // ribbed crew collar
  P([[24, 56], [40, 56], [39, 61], [36, 64], [28, 64], [25, 61]], SK.shade);
  P([[26, 57], [38, 57], [37, 61], [35, 62], [29, 62], [27, 61]], SK.base);
  f(TEE.light, 23, 63, 1, 2); f(TEE.light, 24, 65, 2, 1);

  // ---- face (3/4 view, lit from the upper left) ----
  const face = [[18, 27], [21, 20], [30, 17], [41, 19], [46, 26], [47, 36], [46, 45], [42, 52], [36, 57], [28, 57], [22, 50], [19, 40]];
  P(face, SK.base);
  P([[41, 20], [46, 26], [47, 36], [46, 45], [42, 52], [37, 56], [39, 44], [40, 32]], SK.shade);
  P([[44, 28], [47, 36], [45, 45], [43, 49], [43, 38]], SK.deep, true);
  P([[23, 22], [34, 20], [36, 27], [25, 28]], SK.light, true);
  P([[21, 43], [27, 41], [30, 48], [24, 49]], SK.light, true);        // cheek
  P([[27, 55], [41, 52], [37, 57], [30, 58]], SK.shade);             // under the jaw
  ell(c, 17, 38, 2, 4, SK.base); f(SK.shade, 17, 38, 1, 3); f(SK.deep, 18, 37, 1, 4);

  // ---- brows + eyes + nose + mouth by mood ----
  const up = mood === 'shocked' ? -3 : 0;
  if (mood === 'worried') {
    P([[21, 35], [30, 30], [30, 33], [21, 38]], HAIR); P([[35, 30], [43, 34], [43, 37], [35, 33]], HAIR);
  } else {
    P([[20, 30 + up], [30, 29 + up], [31, 33 + up], [25, 34 + up], [20, 34 + up]], HAIR);
    P([[35, 29 + up], [43, 30 + up], [44, 34 + up], [38, 34 + up], [35, 33 + up]], HAIR);
  }
  const eyeOpen = (cx, rx, ry, iris) => {
    ell(c, cx, 38, rx, ry, '#e8dccc'); ell(c, cx + 1, 38, iris, Math.min(ry, iris), '#3a2418');
    f(INK, cx + 1, 38); f('#ffffff', cx + 1, 37 - (ry > 2 ? 1 : 0));
  };
  if (mood === 'happy') {
    for (const [x, y] of [[23, 39], [24, 38], [25, 37], [26, 37], [27, 37], [28, 37], [29, 38], [30, 38], [31, 39]]) f(INK, x, y);
    for (const [x, y] of [[37, 39], [38, 38], [39, 37], [40, 37], [41, 37], [42, 38], [43, 39]]) f(INK, x, y);
    P([[22, 41], [30, 40], [31, 44], [23, 45]], SK.light);
  } else if (mood === 'shocked') {
    eyeOpen(27, 5, 4, 2); eyeOpen(40, 4, 4, 2);
  } else if (mood === 'sleepy') {
    ell(c, 27, 39, 4, 1, '#e8dccc'); f('#3a2418', 27, 39, 3, 1); f(INK, 22, 38, 10, 1); f(SK.shade, 22, 37, 10, 1);
    ell(c, 40, 39, 3, 1, '#e8dccc'); f('#3a2418', 40, 39, 2, 1); f(INK, 37, 38, 7, 1); f(SK.shade, 37, 37, 7, 1);
  } else {
    eyeOpen(27, 4, 2, 2); eyeOpen(40, 3, 2, 2);
    f(INK, 22, 36, 10, 1); f(SK.shade, 22, 35, 10, 1); f(INK, 37, 36, 7, 1); f(SK.shade, 37, 35, 7, 1);
  }
  f(SK.shade, 23, 41, 8, 1); f(SK.shade, 37, 41, 6, 1);                               // lower lids
  P([[33, 37], [35, 37], [36, 44], [33, 45]], SK.light, true);                         // nose bridge
  P([[37, 39], [39, 41], [39, 46], [37, 46]], SK.shade);
  ell(c, 35, 45, 3, 2, SK.light); f(SK.deep, 32, 47, 2, 1); f(SK.deep, 37, 47, 2, 1); f(SK.shade, 33, 48, 5, 1);
  const M = '#3a1010';
  if (mood === 'happy') {
    P([[27, 52], [41, 52], [39, 57], [29, 57]], M); f('#f4efe0', 28, 52, 12, 2); f('#c06060', 30, 56, 8, 1); f(SK.deep, 26, 52); f(SK.deep, 42, 52);
  } else if (mood === 'shocked') {
    ell(c, 34, 55, 3, 3, M); f('#c06060', 33, 57, 3, 1); f('#f4efe0', 32, 52, 4, 1);
  } else if (mood === 'worried') {
    f('#7a3a32', 30, 54, 9, 1); f('#c07468', 31, 55, 7, 1); f(SK.deep, 29, 55); f(SK.deep, 39, 55);
  } else {
    f('#7a3a32', 29, 53, 10, 1); f('#c07468', 30, 54, 8, 2); f('#d8907e', 31, 54, 5, 1); f(SK.deep, 28, 53); f(SK.deep, 39, 53);
  }
  P([[28, 57], [40, 56], [37, 59], [31, 59]], SK.deep, true);                          // chin shadow

  // ---- hair: swept-up spikes, fringe, sheen ----
  P([[15, 34], [13, 26], [14, 19], [19, 12], [27, 9], [36, 8], [44, 10], [49, 15], [51, 23], [49, 30], [46, 22], [41, 19], [31, 17], [24, 20], [20, 28], [19, 35]], HAIR);
  for (const t of [[[19, 12], [17, 6], [25, 9]], [[26, 8], [28, 3], [34, 6]], [[33, 6], [39, 3], [42, 8]], [[41, 9], [48, 6], [48, 15]], [[14, 20], [10, 16], [16, 15]], [[50, 17], [55, 17], [51, 25]]]) P(t, HAIR);
  for (const t of [[[21, 19], [24, 31], [28, 20]], [[29, 18], [32, 27], [35, 18]], [[36, 18], [40, 26], [43, 19]], [[43, 19], [46, 24], [45, 29]]]) P(t, HAIR);
  for (const [x, y, w] of [[20, 11, 4], [27, 7, 4], [35, 7, 4], [42, 9, 3], [22, 15, 5], [32, 13, 5], [40, 14, 4], [18, 20, 3]]) f('#3f4468', x, y, w, 1);
}
