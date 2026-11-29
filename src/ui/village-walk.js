// Village walkable-area mask (lane C), for assets/sprites/village-plaza-480.png (480x270).
// The polygon below is traced on the 1536px source art (top 864 rows) and scaled by K.
// The player's feet (x, y) must lie inside it and outside every BLOCK rect (480px space).

const K = 480 / 1536;

const POLY_SRC = [
  [520, 330], [560, 270], [1010, 270], [1020, 330], [1120, 370], [1170, 400],
  [1130, 470], [1150, 560], [1110, 640], [1000, 640], [950, 690], [800, 705],
  [790, 780], [700, 800], [640, 760], [600, 690], [500, 640], [440, 590],
  [420, 520], [300, 470], [230, 420], [330, 385], [440, 375],
];
const POLY = POLY_SRC.map(([x, y]) => [x * K, y * K]);

export const SPAWN = { x: 240, y: 200 };

// [xMin, yMin, xMax, yMax] in 480px space
const BLOCK = [
  [101, 163, 114, 186],  // left flag post (345,550 in source)
  [158, 197, 176, 222],  // lower-left flag post
  [366, 133, 384, 160],  // right flag post
];

// Gate: arch of the coliseum at the top centre.
const GATE = { xMin: 215, xMax: 265, yMax: 100 };

function inPoly(x, y) {
  let inside = false;
  for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
    const [xi, yi] = POLY[i], [xj, yj] = POLY[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** @param {number[][]} [extra] extra [xMin, yMin, xMax, yMax] blocks, e.g. the quest stall */
export function walkable(x, y, extra) {
  if (!inPoly(x, y)) return false;
  const hit = (r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
  return !BLOCK.some(hit) && !(extra && extra.some(hit));
}

/** Move (x, y) by (dx, dy), sliding along obstacles. */
export function moveWithSlide(x, y, dx, dy, extra) {
  let nx = x, ny = y;
  if (walkable(x + dx, y, extra)) nx = x + dx;
  if (walkable(nx, y + dy, extra)) ny = y + dy;
  return { x: nx, y: ny };
}

export function atGate(x, y) {
  return x >= GATE.xMin && x <= GATE.xMax && y <= GATE.yMax;
}
