// Title screen art (lane C): a vined wooden sign over a pixel landscape, drawn on a tiny
// 240x135 canvas and scaled up with image-rendering: pixelated. Pure canvas, no assets.

const W = 240;
const H = 135;

// 5x7 bitmap font; only the letters the title uses.
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
};

const SKY = ['#1f5fd0', '#2a70dc', '#3a84e6', '#4f98ee', '#68adf3', '#84c0f7', '#a3d3fa', '#c2e4fc'];
const CLOUDS = [
  { x: 10, y: 14, s: 1, v: 3 }, { x: 120, y: 6, s: 1.3, v: 2 }, { x: 170, y: 24, s: 0.8, v: 4 },
  { x: 40, y: 68, s: 0.9, v: 2.5 },
];
const SKULL = ['.wwwww.', 'wwwwwww', 'wkkwkkw', 'wkkwkkw', 'wwwkwww', '.wwwww.', '.w.w.w.'];

const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

function textWidth(str, scale, gap) {
  let w = 0;
  for (const ch of str) w += (ch === ' ' ? 3 * scale : 5 * scale + gap * scale);
  return w - gap * scale;
}

function drawText(g, str, x, y, scale) {
  let cx = x;
  for (const ch of str) {
    if (ch === ' ') { cx += 3 * scale; continue; }
    const rows = FONT[ch];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) if (rows[r][c] === '1') g.fillRect(cx + c * scale, y + r * scale, scale, scale);
    }
    cx += 5 * scale + scale;
  }
}

/** Text centred on cx with a chunky outline + drop shadow. */
function outlined(g, str, cx, y, scale, fill, edge, shadow) {
  const x = Math.round(cx - textWidth(str, scale, 1) / 2);
  g.fillStyle = shadow;
  drawText(g, str, x, y + scale * 2, scale);
  g.fillStyle = edge;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
    drawText(g, str, x + dx * scale, y + dy * scale, scale);
  }
  g.fillStyle = fill;
  drawText(g, str, x, y, scale);
}

function tri(g, cx, top, h, half, c) {
  g.fillStyle = c;
  for (let i = 0; i < h; i++) { const w = Math.ceil((half * (i + 1)) / h); g.fillRect(cx - w, top + i, w * 2 + 1, 1); }
}

function cloud(g, x, y, s) {
  const r = (dx, dy, w, h, c) => rect(g, x + dx * s, y + dy * s, Math.ceil(w * s), Math.ceil(h * s), c);
  r(4, 6, 40, 8, '#cfe3f5'); r(0, 8, 48, 6, '#cfe3f5');
  r(10, 2, 14, 8, '#ffffff'); r(20, 0, 14, 10, '#ffffff'); r(4, 6, 40, 6, '#ffffff'); r(0, 8, 48, 3, '#ffffff');
}

function mountain(g, cx, base, h, half, body, snow) {
  tri(g, cx, base - h, h, half, body);
  tri(g, cx, base - h, Math.floor(h * 0.3), Math.ceil(half * 0.3), snow);
}

function pine(g, x, base, h) {
  rect(g, x - 1, base - 3, 3, 3, '#4a2a14');
  for (let i = 0; i < 3; i++) {
    const top = base - h + i * Math.floor(h / 4);
    tri(g, x, top, Math.floor(h / 2), 3 + i * 2, '#1d5a3a');
    tri(g, x - 1, top, Math.floor(h / 2), 2 + i * 2, '#2f7a4c');
  }
}

function castle(g, x, base) {
  const wall = '#8fa6d8';
  const shade = '#6a82b8';
  rect(g, x, base - 24, 30, 24, wall); rect(g, x, base - 24, 30, 2, shade);
  for (const [tx, ty, tw] of [[x - 4, 34, 9], [x + 10, 42, 11], [x + 25, 30, 9]]) {
    rect(g, tx, base - ty, tw, ty, wall); rect(g, tx + tw - 2, base - ty, 2, ty, shade);
    tri(g, tx + Math.floor(tw / 2), base - ty - 9, 9, Math.ceil(tw / 2) + 1, '#3f5fb0');
    rect(g, tx + Math.floor(tw / 2), base - ty + 6, 1, 3, '#2a2f66');
  }
  rect(g, x + 12, base - 8, 6, 8, '#2a2f66');
}

function plank(g, x, y, w, h, fill = '#c9944a', shade = '#a9763a') {
  rect(g, x - 2, y - 2, w + 4, h + 4, '#3a1c0c');
  rect(g, x - 1, y - 1, w + 2, h + 2, '#6a3a16');
  rect(g, x, y, w, h, fill); rect(g, x, y, w, 1, '#e6b468');
  for (let ly = y + 7, i = 0; ly < y + h - 1; ly += 8, i++) {
    rect(g, x, ly, w, 1, shade);
    const kx = x + ((i * 41 + 17) % Math.max(1, w - 10)) + 3;
    rect(g, kx, ly - 3, 4, 1, shade); rect(g, kx + 1, ly - 4, 2, 1, shade);
  }
}

function leaf(g, x, y) {
  rect(g, x, y, 5, 3, '#1f5a1c'); rect(g, x + 1, y - 1, 3, 1, '#1f5a1c');
  rect(g, x + 1, y, 3, 2, '#52b844'); rect(g, x + 2, y, 1, 1, '#8ee070');
}

function skull(g, x, y) {
  SKULL.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== '.') rect(g, x + c, y + r, 1, 1, ch === 'w' ? '#f3e6cf' : '#2a1a12');
  }));
}

function flag(g, x, y, tt) {
  rect(g, x, y, 2, 20, '#6a3a16'); rect(g, x, y, 2, 1, '#c9944a');
  for (let c = 0; c < 22; c++) {
    const off = Math.round(Math.sin(tt * 4 + c * 0.45) * (1 + c / 12));
    rect(g, x + 2 + c, y + 1 + off + Math.floor(c / 6), 1, 13 - Math.floor(c / 3), c % 4 === 0 ? '#a01e24' : '#c8282e');
  }
  skull(g, x + 6, y + 3 + Math.round(Math.sin(tt * 4 + 2.7) * 1.2));
}

function props(g) {
  for (const fx of [8, 24, 40]) rect(g, fx, 98, 3, 14, '#8a5224');
  rect(g, 8, 101, 35, 2, '#a9693a'); rect(g, 8, 107, 35, 2, '#a9693a');
  rect(g, 60, 104, 14, 9, '#8c8c98'); rect(g, 62, 102, 10, 3, '#a8a8b4'); rect(g, 60, 110, 14, 3, '#6a6a78');
  for (const bx of [50, 78, 160, 176]) { rect(g, bx, 106, 9, 6, '#2f8a34'); rect(g, bx + 1, 104, 6, 3, '#4cb048'); }
  for (const [fx, fy] of [[56, 110], [82, 111], [166, 110], [226, 112], [36, 113]]) {
    rect(g, fx, fy, 3, 3, '#ffffff'); rect(g, fx + 1, fy + 1, 1, 1, '#f0c030');
  }
  rect(g, 190, 100, 13, 13, '#7a4a22'); rect(g, 190, 103, 13, 2, '#3a1c0c'); rect(g, 190, 109, 13, 2, '#3a1c0c'); rect(g, 192, 100, 2, 13, '#9a6232');
  rect(g, 206, 102, 14, 11, '#a9693a'); rect(g, 206, 102, 14, 1, '#c98a4a');
  rect(g, 206, 102, 2, 11, '#6a3a16'); rect(g, 218, 102, 2, 11, '#6a3a16'); rect(g, 206, 107, 14, 1, '#6a3a16');
}

/** Starts the animated title art on `canvas`. Returns stop(). Paused while the canvas is hidden. */
export function startTitleArt(canvas) {
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  let raf = 0;
  let last = 0;
  let t = 0;

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (canvas.offsetParent === null) { last = now; return; } // hidden screen
    t += Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    draw(t);
  };

  function draw(tt) {
    const band = Math.ceil(112 / SKY.length);
    SKY.forEach((c, i) => rect(g, 0, i * band, W, band, c));
    for (const c of CLOUDS) cloud(g, ((c.x + tt * c.v) % (W + 70)) - 55, c.y, c.s);

    mountain(g, 50, 112, 48, 56, '#7fa6dc', '#ffffff');
    mountain(g, 130, 112, 42, 50, '#7fa6dc', '#ffffff');
    mountain(g, 90, 112, 30, 46, '#4f86c8', '#e8f2ff');
    tri(g, 214, 82, 30, 44, '#5a8a6a'); tri(g, 214, 82, 30, 30, '#6a9a78');
    castle(g, 202, 90);
    for (const [px, ph] of [[6, 36], [18, 28], [30, 32], [70, 24], [226, 30]]) pine(g, px, 112, ph);

    rect(g, 0, 112, W, 23, '#3f9a3a'); rect(g, 0, 112, W, 2, '#6ccc54');
    rect(g, 0, 124, W, 11, '#7a4a22');
    for (let x = 0; x < W; x += 11) { rect(g, x + ((x * 5) % 7), 126 + ((x * 3) % 6), 4, 3, '#5a3416'); rect(g, x, 120, 2, 1, '#2f7a2e'); }
    props(g);

    // sign: posts, main plank, vines, logo with skull for the O, subtitle plank
    for (const px of [52, 182]) { rect(g, px - 3, 70, 8, 44, '#6a3a16'); rect(g, px - 3, 70, 3, 44, '#9a5c25'); rect(g, px + 2, 70, 3, 44, '#4a2410'); }
    plank(g, 34, 26, 172, 44);
    for (let x = 38; x < 204; x += 9) leaf(g, x, 23 + ((x * 7) % 3));
    for (let y = 30; y < 66; y += 8) { leaf(g, 30, y); if (y > 36) leaf(g, 205, y + 2); }
    flag(g, 188, 6, tt);
    const lx = 120 - textWidth('DIE ONCE', 3, 1) / 2;
    outlined(g, 'DIE ONCE', 120, 32, 3, '#e8452a', '#3a1208', '#7a3a18');
    skull(g, Math.round(lx + 4 * 18 + 4), 39);
    rect(g, 44, 40, 4, 4, '#e0a020'); rect(g, 192, 40, 4, 4, '#e0a020');
    plank(g, 80, 62, 80, 13, '#d9a458', '#b9843a');
    outlined(g, 'YOU DIE ONCE', 120, 65, 1, '#fff2c8', '#2a1a12', '#2a1a12');

    // CLICK TO PLAY: dark plate with gold trim, presses on a beat, text blinks
    const by = 86 + (Math.floor(tt * 2) % 2);
    rect(g, 74, by - 1, 92, 17, '#e0b13b'); rect(g, 75, by, 90, 15, '#2a1a12'); rect(g, 77, by + 2, 86, 11, '#3a261a');
    rect(g, 80, by + 6, 3, 3, '#e0b13b'); rect(g, 157, by + 6, 3, 3, '#e0b13b');
    if (Math.floor(tt * 2.5) % 4 !== 3) outlined(g, 'CLICK TO PLAY', 120, by + 4, 1, '#fff2c8', '#2a1a12', '#2a1a12');

    for (let i = 0; i < 3; i++) rect(g, (tt * 14 + i * 90) % W, (tt * 9 + i * 37) % 100, 2, 1, '#6ccc54');
  }

  raf = requestAnimationFrame(frame);
  draw(0);
  return () => cancelAnimationFrame(raf);
}
