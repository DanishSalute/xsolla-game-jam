// Meadow map for round 1 (lane B): a fenced grass field with dirt patches, a mossy cliff with a waterfall
// and pond along the top, bushes and stumps around the edges. Drawn once in code onto a 480x270 canvas
// texture (no image files). Original art in the style of a top-down farm-field reference.
// The play area is unchanged: WORLD.ARENA with the rounded corners (src/game/arena.js).
import { WORLD } from '../../core/config.js';

export const MEADOW = Object.freeze({
  key: 'arena.meadow',
  waterKey: 'arena.waterfall',
  fall: Object.freeze({ x: 118, y: 11, w: 14, h: 41 }), // animated tile sprite on top of the cliff
  gate: Object.freeze({ frame: '#4a3a1c', door: '#17110b' }),
});

const P = {
  grass: '#4a9e32', grassDark: '#3f8d2c', grassLight: '#5cb236', tuft: '#7ad33f',
  margin: '#37872b', marginDark: '#2e7326',
  dirt: '#cda266', dirtRim: '#b58650', dirtDark: '#b98a52', pebble: '#e6c488',
  cliff: '#8a6a2c', cliffDark: '#5f4820', cliffLight: '#a8843a', moss: '#6fae35', mossDark: '#4f8a28',
  water: '#3f8fd8', waterLight: '#9fd8ff', waterDark: '#2a6bb0',
  wood: '#7a5a32', woodDark: '#3b2a18', woodLight: '#a8844a',
  bush: ['#1f5a22', '#2f7a2a', '#4aa83a', '#8be05a'],
};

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

function makeNoise(seed) {
  const r = rng(seed);
  const N = 64;
  const g = Array.from({ length: N * N }, r);
  const at = (x, y) => g[(((y % N) + N) % N) * N + (((x % N) + N) % N)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = (x - xi) ** 2 * (3 - 2 * (x - xi)), v = (y - yi) ** 2 * (3 - 2 * (y - yi));
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
}

const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

/** Is (x, y) inside the rounded play area (inset px smaller)? Same shape as src/game/arena.js. */
function inArena(x, y, inset = 0) {
  const a = WORLD.ARENA, r = 44 - inset;
  const x0 = a.x + inset, x1 = a.x + a.w - inset, y0 = a.y + inset, y1 = a.y + a.h - inset;
  if (x < x0 || x >= x1 || y < y0 || y >= y1) return false;
  const cx = x < x0 + r ? x0 + r : x >= x1 - r ? x1 - r : x;
  const cy = y < y0 + r ? y0 + r : y >= y1 - r ? y1 - r : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

function disc(c, cx, cy, r, col) {
  c.fillStyle = col;
  for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); }
}

function bush(c, x, y, r) {
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - r, y + r - 1, r * 2 + 2, 2);
  disc(c, x, y, r + 1, P.bush[0]); disc(c, x, y, r, P.bush[1]);
  disc(c, x - 1, y - 1, Math.max(1, r - 2), P.bush[2]);
  c.fillStyle = P.bush[3]; c.fillRect(x - 2, y - r + 2, 2, 1); c.fillRect(x + 1, y - 1, 1, 1);
}

function fence(c) {
  // rounded rectangle a few px outside the play area; the straight top edge is the cliff foot, left open.
  const x0 = 21, y0 = 53, x1 = 459, y1 = 253, r = 35;
  const pts = [];
  const arc = (cx, cy, a0, a1) => { const n = Math.ceil(Math.abs(a1 - a0) * r); for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const line = (ax, ay, bx, by) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let i = 0; i <= n; i++) pts.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]); };
  arc(x0 + r, y0 + r, -Math.PI / 2, -Math.PI);                 // top-left corner
  line(x0, y0 + r, x0, y1 - r);
  arc(x0 + r, y1 - r, Math.PI, Math.PI / 2);                   // bottom-left
  line(x0 + r, y1, x1 - r, y1);
  arc(x1 - r, y1 - r, Math.PI / 2, 0);                         // bottom-right
  line(x1, y1 - r, x1, y0 + r);
  arc(x1 - r, y0 + r, 0, -Math.PI / 2);                        // top-right
  for (const [px, py] of pts) { c.fillStyle = P.woodDark; c.fillRect(Math.round(px) - 1, Math.round(py) + 1, 3, 2); }
  for (const [px, py] of pts) { c.fillStyle = P.wood; c.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 2); }
  for (const [px, py] of pts) { c.fillStyle = P.woodLight; c.fillRect(Math.round(px), Math.round(py) - 1, 1, 1); }
  for (let i = 0; i < pts.length; i += 14) {                   // posts
    const x = Math.round(pts[i][0]), y = Math.round(pts[i][1]);
    c.fillStyle = P.woodDark; c.fillRect(x - 2, y - 5, 4, 8);
    c.fillStyle = P.wood; c.fillRect(x - 1, y - 5, 2, 7);
    c.fillStyle = P.woodLight; c.fillRect(x - 1, y - 5, 2, 1);
  }
}

function drawMeadow(canvas) {
  const W = canvas.width, H = canvas.height, c = canvas.getContext('2d');
  const n1 = makeNoise(7), n2 = makeNoise(21), n3 = makeNoise(55);
  const img = c.createImageData(W, H);
  const dirt = new Uint8Array(W * H);
  const put = (x, y, col) => { const i = (y * W + x) * 4; img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255; };
  const C = Object.fromEntries(Object.entries(P).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, rgb(v)]));
  const A = WORLD.ARENA;
  const cliffTop = 11, foot = (x) => Math.round(50 + n3(x / 9, 3) * 7); // jagged foot of the cliff, y 50..57
  const r = rng(99);

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let col;
    if (y < Math.min(foot(x), A.y)) {
      if (y < cliffTop) col = n2(x / 5, y / 5) > 0.55 ? C.marginDark : C.margin;                 // plateau
      else {
        const lip = 3 + Math.round(n2(x / 3, 9) * 3);
        const strata = (y + Math.round(n3(x / 14, y / 6) * 3)) % 7 === 0;
        if (y < cliffTop + lip) col = y === cliffTop + lip - 1 ? C.mossDark : C.moss;             // mossy lip
        else col = strata ? C.cliffDark : n1(x / 3, y / 3) > 0.7 ? C.cliffLight : C.cliff;
        if (y >= foot(x) - 2) col = C.cliffDark;                                                  // shadow at the foot
      }
    } else if (!inArena(x, y)) {
      col = n2(x / 8, y / 8) > 0.6 ? C.marginDark : C.margin;                                      // outside the fence
      if (r() < 0.04) col = C.grassDark;
    } else {
      const bonus = 0.16 * (1 - Math.hypot((x - 240) / 216, (y - 153) / 97));
      const d = n1(x / 46, y / 40) * 0.84 + n2(x / 17, y / 15) * 0.16 + bonus;
      if (d > 0.56) { dirt[y * W + x] = 1; col = r() < 0.05 ? C.dirtDark : C.dirt; }
      else col = n2(x / 12, y / 12) > 0.64 ? C.grassDark : C.grass;
    }
    put(x, y, col);
  }
  // patch edges: dark rim on dirt, light fringe on grass beside it
  const isDirt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && dirt[y * W + x] === 1;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const nb = isDirt(x - 1, y) || isDirt(x + 1, y) || isDirt(x, y - 1) || isDirt(x, y + 1);
    if (!nb) continue;
    if (isDirt(x, y)) { if (!(isDirt(x - 1, y) && isDirt(x + 1, y) && isDirt(x, y - 1) && isDirt(x, y + 1))) put(x, y, C.dirtRim); }
    else if (inArena(x, y)) put(x, y, C.grassLight);
  }
  c.putImageData(img, 0, 0);

  // top strip dressing: forest on the plateau, stairs, pond, foam
  for (let x = 0; x < W; x += 13) bush(c, x + Math.round(r() * 6), 1 + Math.round(r() * 3), 7 + Math.round(r() * 3));
  for (let i = 0; i < 4; i++) { c.fillStyle = P.woodDark; c.fillRect(372 - i, 36 + i * 4, 18 + i * 2, 4); c.fillStyle = P.woodLight; c.fillRect(373 - i, 36 + i * 4, 16 + i * 2, 3); }
  const pond = (cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); } };
  pond(125, 51, 25, 5, P.cliffDark); pond(125, 51, 23, 4, P.water);
  for (let i = 0; i < 8; i++) { c.fillStyle = P.waterLight; c.fillRect(105 + Math.round(r() * 40), 49 + Math.round(r() * 5), 3, 1); }
  c.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) c.fillRect(MEADOW.fall.x - 1 + Math.round(r() * 16), 46 + Math.round(r() * 4), 2, 1);

  // edge dressing: bushes and stumps outside the fence
  for (const [x, y, rr] of [[9, 78, 6], [13, 118, 5], [8, 160, 7], [12, 205, 5], [10, 244, 6], [470, 84, 6], [467, 126, 5], [472, 170, 7], [468, 214, 5], [471, 250, 6],
    [48, 262, 6], [110, 264, 5], [178, 265, 6], [250, 266, 5], [318, 264, 6], [388, 265, 5], [440, 262, 6], [28, 66, 5], [452, 66, 5]]) bush(c, x, y, rr);
  for (const [x, y] of [[14, 138], [11, 226], [466, 148], [469, 236]]) { disc(c, x, y, 4, P.woodDark); disc(c, x, y - 1, 3, P.wood); disc(c, x, y - 1, 1, P.woodLight); }

  // grass tufts, flowers, pebbles
  for (let i = 0; i < 320; i++) {
    const x = 2 + Math.floor(r() * (W - 4)), y = A.y + Math.floor(r() * (H - A.y - 3));
    if (dirt[y * W + x]) { if (r() < 0.5) { c.fillStyle = P.pebble; c.fillRect(x, y, 2, 1); } continue; }
    c.fillStyle = P.tuft; c.fillRect(x, y, 1, 1); c.fillRect(x - 1, y - 1, 1, 1); c.fillRect(x + 1, y - 1, 1, 1);
  }
  for (let i = 0; i < 46; i++) {
    const x = 4 + Math.floor(r() * (W - 8)), y = A.y + 3 + Math.floor(r() * (H - A.y - 8));
    if (dirt[y * W + x]) continue;
    const col = ['#ffffff', '#ff9ad0', '#ffe27a', '#d9b0ff'][i % 4];
    c.fillStyle = col; c.fillRect(x, y, 2, 2); c.fillStyle = '#ffd34d'; c.fillRect(x, y, 1, 1);
  }
  fence(c);
}

function drawWaterfall(canvas) {
  const W = canvas.width, H = canvas.height, c = canvas.getContext('2d');
  const r = rng(5);
  c.fillStyle = P.water; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { c.fillStyle = P.waterLight; c.fillRect(1 + Math.floor(r() * (W - 2)), Math.floor(r() * H), 1, 3 + Math.floor(r() * 5)); }
  for (let i = 0; i < 6; i++) { c.fillStyle = P.waterDark; c.fillRect(1 + Math.floor(r() * (W - 2)), Math.floor(r() * H), 1, 2 + Math.floor(r() * 4)); }
  c.fillStyle = P.cliffDark; c.fillRect(0, 0, 1, H); c.fillRect(W - 1, 0, 1, H);
}

/** Create the meadow textures once. */
export function ensureMeadow(scene) {
  if (!scene.textures.exists(MEADOW.key)) {
    const cv = document.createElement('canvas');
    cv.width = WORLD.W; cv.height = WORLD.H;
    drawMeadow(cv);
    scene.textures.addCanvas(MEADOW.key, cv);
  }
  if (!scene.textures.exists(MEADOW.waterKey)) {
    const cv = document.createElement('canvas');
    cv.width = MEADOW.fall.w; cv.height = 16;
    drawWaterfall(cv);
    scene.textures.addCanvas(MEADOW.waterKey, cv);
  }
}
