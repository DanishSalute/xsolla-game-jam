// Spectator art for the crowd (lane B): eight chibi village onlookers (Cozy Meadow palette), drawn in code
// onto small canvases (no image files). Each character gets one texture with 5 pose frames:
//   idle, idle2 (one arm waves), cheer, cheer2 (arms up, wide), gasp (hands to cheeks).
// Body space is 16 x 20 art pixels; the frame has a 1 px margin for the auto outline.

export const POSES = Object.freeze(['idle', 'idle2', 'cheer', 'cheer2', 'gasp']);
export const FRAME = Object.freeze({ w: 18, h: 22 });

const INK = '#3b2a1e'; // Cozy Meadow outline
const WHITE = '#f6efdc';
const SKIN = {
  fair: ['#f3c9a0', '#d9a07a'], pale: ['#f8dcc0', '#e0b090'], tan: ['#d49666', '#b0764c'], dark: ['#8a5a3c', '#6b4129'],
};

// Village onlookers. outfit: tunic (shirt + trousers) | dress (long skirt) | apron (tunic + apron).
// kid: 2 px shorter. sleeves: arms drawn in cloth colour. hat: straw | cap | scarf | none; hair: short | bun | long | bald | tuft.
const VARIANTS = [
  { skin: SKIN.fair, hair: '#8a5a2c', style: 'short', hat: 'straw', outfit: 'tunic', cloth: '#6f9a4a', shade: '#557a38', pants: '#7a5a3a', belt: '#7a4a28' },
  { skin: SKIN.pale, hair: '#c9622e', style: 'bun', outfit: 'dress', cloth: '#d8a03a', shade: '#b4802a', pants: '#b4802a', belt: '#f6efdc', sleeves: true },
  { skin: SKIN.dark, hair: '#2a1e1a', style: 'short', hat: 'cap', outfit: 'tunic', cloth: '#b4533a', shade: '#8f402c', pants: '#5a4a3a', belt: '#3b2a1e' },
  { skin: SKIN.tan, hair: '#4a3022', style: 'long', hat: 'scarf', band: '#c2553c', outfit: 'apron', cloth: '#7a9ab0', shade: '#5f7c92', pants: '#f6efdc', belt: '#f6efdc' },
  { skin: SKIN.fair, hair: '#d8d8d8', style: 'bald', beard: true, outfit: 'tunic', cloth: '#a8895a', shade: '#8a6e44', pants: '#5a4a3a', belt: '#7a4a28', sleeves: true },
  { skin: SKIN.pale, hair: '#e0b050', style: 'tuft', outfit: 'tunic', cloth: '#d86a50', shade: '#b4503a', pants: '#6f8a58', belt: '#7a4a28', kid: true },
  { skin: SKIN.tan, hair: '#3a2a22', style: 'bun', hat: 'straw', outfit: 'apron', cloth: '#e8dcb8', shade: '#c9bc94', pants: '#8a4a3a', belt: '#8a4a3a', sleeves: true },
  { skin: SKIN.dark, hair: '#1c1814', style: 'long', outfit: 'dress', cloth: '#8a6aa0', shade: '#6c4f82', pants: '#6c4f82', belt: '#f2c14a', kid: true },
];
export const VARIANT_COUNT = VARIANTS.length;

// [x, y, w, h] rectangles of bare arm, per pose (body space; the right arm mirrors the left one except idle2).
const LEFT_ARM = {
  idle: [[3, 10, 1, 5]], idle2: [[3, 10, 1, 5]], gasp: [[3, 10, 1, 2], [3, 8, 2, 2]],
  cheer: [[3, 10, 1, 1], [2, 5, 1, 6]], cheer2: [[3, 10, 1, 1], [2, 9, 1, 1], [1, 7, 1, 2], [0, 5, 1, 2]],
};
const mirror = (r) => [15 - r[0] - (r[2] - 1), r[1], r[2], r[3]];
const RIGHT_WAVE = [[12, 10, 1, 2], [13, 8, 1, 3], [13, 6, 1, 2]];

function drawFigure(c, v, pose) {
  const f = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const [sk, sh] = v.skin;
  const armCol = v.sleeves ? v.cloth : sk;

  if (v.style === 'long') { f(v.hair, 2, 4, 2, 8); f(v.hair, 12, 4, 2, 8); }

  // legs + boots
  if (v.outfit !== 'dress') {
    f(v.pants, 5, 15, 2, 4); f(v.pants, 9, 15, 2, 4); f(v.pants, 5, 15, 6, 1);
  }
  f('#5a3a24', 5, 19, 2, 1); f('#5a3a24', 9, 19, 2, 1);

  // body
  if (v.outfit === 'dress') {
    f(v.cloth, 4, 10, 8, 9); f(v.shade, 6, 14, 1, 5); f(v.shade, 9, 14, 1, 5); f(v.belt, 4, 12, 8, 1);
    for (let x = 4; x < 12; x += 2) f(v.shade, x, 18);
  } else {
    f(v.cloth, 4, 10, 8, 6); f(v.shade, 4, 15, 8, 1); f(v.belt, 4, 13, 8, 1); f('#f2c14a', 7, 13, 2, 1);
    if (v.outfit === 'apron') { f(WHITE, 5, 11, 6, 5); f(v.shade, 5, 15, 6, 1); f(INK, 5, 10, 1, 1); f(INK, 10, 10, 1, 1); }
  }
  f(sk, 7, 10, 2, 1); // neck

  // arms
  const left = LEFT_ARM[pose];
  for (const r of left) f(armCol, ...r);
  for (const r of (pose === 'idle2' ? RIGHT_WAVE : left.map(mirror))) f(armCol, ...r);
  if (v.sleeves) { // bare hands
    const hand = (r) => f(sk, r[0], r[1], 1, 1);
    if (pose === 'idle' || pose === 'idle2') { hand([3, 14]); if (pose === 'idle') hand([12, 14]); else hand([13, 6]); }
    else if (pose === 'gasp') { hand([4, 8]); hand([11, 8]); }
    else { hand(left[left.length - 1]); hand(left.map(mirror)[left.length - 1]); }
  }

  // head
  f(sk, 3, 4, 10, 6); c.clearRect(3, 9, 1, 1); c.clearRect(12, 9, 1, 1); f(sh, 4, 9, 8, 1);
  const h = v.hair;
  if (v.style === 'bun') { f(h, 4, 2, 8, 1); f(h, 3, 3, 10, 2); f(h, 3, 5, 1, 3); f(h, 12, 5, 1, 3); f(h, 6, 0, 4, 2); }
  else if (v.style === 'tuft') { f(h, 4, 2, 8, 1); f(h, 3, 3, 10, 2); f(h, 3, 5, 1, 2); f(h, 12, 5, 1, 2); f(h, 7, 0, 2, 2); f(h, 8, 1, 2, 1); }
  else if (v.style === 'long') { f(h, 4, 2, 8, 1); f(h, 3, 3, 10, 2); f(h, 3, 5, 1, 5); f(h, 12, 5, 1, 5); f(h, 4, 5, 8, 1); }
  else if (v.style === 'bald') { f(h, 3, 6, 1, 2); f(h, 12, 6, 1, 2); f(sh, 5, 4, 3, 1); }
  else { f(h, 4, 2, 8, 1); f(h, 3, 3, 10, 2); f(h, 3, 5, 1, 2); f(h, 12, 5, 1, 2); f(h, 4, 5, 3, 1); f(h, 9, 5, 3, 1); }
  if (v.beard) { f(h, 4, 8, 2, 2); f(h, 10, 8, 2, 2); f(h, 5, 10, 6, 1); }
  if (v.hat === 'straw') { f('#e3c36a', 1, 3, 14, 1); f('#e3c36a', 3, 1, 10, 2); f('#c9a44a', 3, 3, 10, 1); f('#b5534a', 3, 2, 10, 1); }
  else if (v.hat === 'cap') { f(v.shade, 3, 2, 10, 2); f(v.cloth, 4, 1, 8, 1); f(v.shade, 2, 4, 3, 1); }
  else if (v.hat === 'scarf') { f(v.band, 3, 2, 10, 3); f(v.band, 12, 5, 2, 2); f(WHITE, 5, 3); f(WHITE, 9, 4); }

  // face
  if (pose === 'cheer' || pose === 'cheer2') { f(INK, 5, 7); f(INK, 6, 6); f(INK, 9, 6); f(INK, 10, 7); }       // happy ^ ^
  else if (pose === 'gasp') { f(WHITE, 5, 6, 2, 2); f(WHITE, 9, 6, 2, 2); f(INK, 6, 7); f(INK, 9, 7); }        // wide eyes
  else { f(WHITE, 5, 6); f(INK, 6, 6, 1, 2); f(INK, 9, 6, 1, 2); f(WHITE, 10, 6); }
  if (pose === 'cheer' || pose === 'cheer2') { f('#5a1a1a', 6, 8, 4, 1); f('#5a1a1a', 7, 9, 2, 1); f('#e06a64', 7, 9); }
  else if (pose === 'gasp') f('#5a1a1a', 7, 8, 2, 2);
  else f('#b5534a', 7, 8, 2, 1);
  f('#f0a090', 4, 8); f('#f0a090', 11, 8); // cosy cheeks
}

/** 1 px dark outline around every opaque pixel, per frame (frames have a 1 px empty margin). */
function outline(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  const edge = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (a(x, y) === 0 && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) edge.push(x, y);
  }
  ctx.fillStyle = INK;
  for (let i = 0; i < edge.length; i += 2) ctx.fillRect(edge[i], edge[i + 1], 1, 1);
}

/** Create (once) the spectator textures; returns their keys. Frames are named after POSES. */
export function ensureSpectators(scene) {
  return VARIANTS.map((v, i) => {
    const key = `crowd.${i}`;
    if (scene.textures.exists(key)) return key;
    const canvas = document.createElement('canvas');
    canvas.width = FRAME.w * POSES.length;
    canvas.height = FRAME.h;
    const ctx = canvas.getContext('2d');
    POSES.forEach((pose, p) => {
      ctx.save();
      ctx.translate(p * FRAME.w + 1, 1);
      drawFigure(ctx, v, pose);
      ctx.restore();
      if (v.kid) { // drop 2 px out of the torso so kids stand shorter (feet stay put)
        const x0 = p * FRAME.w;
        ctx.drawImage(canvas, x0, 0, FRAME.w, 13, x0, 2, FRAME.w, 13);
        ctx.clearRect(x0, 0, FRAME.w, 2);
      }
    });
    // outline needs each frame separately so margins never merge
    POSES.forEach((_, p) => {
      const part = ctx.getImageData(p * FRAME.w, 0, FRAME.w, FRAME.h);
      const tmp = document.createElement('canvas');
      tmp.width = FRAME.w; tmp.height = FRAME.h;
      const t = tmp.getContext('2d');
      t.putImageData(part, 0, 0);
      outline(t, FRAME.w, FRAME.h);
      ctx.clearRect(p * FRAME.w, 0, FRAME.w, FRAME.h);
      ctx.drawImage(tmp, p * FRAME.w, 0);
    });
    const tex = scene.textures.addCanvas(key, canvas);
    POSES.forEach((pose, p) => tex.add(pose, 0, p * FRAME.w, 0, FRAME.w, FRAME.h));
    return key;
  });
}
