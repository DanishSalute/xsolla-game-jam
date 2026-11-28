// Spectator art for the crowd (lane B): six chibi characters in ancient Greek dress, drawn in code
// onto small canvases (no image files). Each character gets one texture with 5 pose frames:
//   idle, idle2 (one arm waves), cheer, cheer2 (arms up, wide), gasp (hands to cheeks).
// Body space is 16 x 20 art pixels; the frame has a 1 px margin for the auto outline.
// Original art, drawn from a character-sheet style reference, not copied from any game.

export const POSES = Object.freeze(['idle', 'idle2', 'cheer', 'cheer2', 'gasp']);
export const FRAME = Object.freeze({ w: 18, h: 22 });

const INK = '#2a1a24';
const WHITE = '#f3ecd8';
const SKIN = {
  fair: ['#f6d2ad', '#e0a77f'], pale: ['#fbe0c8', '#e8b898'], tan: ['#d99a6c', '#b57a50'], dark: ['#8a5a3c', '#6b4129'],
};

// outfit: chiton (knee length), peplos (long), himation (cloth draped over one shoulder)
const VARIANTS = [
  { skin: SKIN.fair, hair: '#e0b050', style: 'short', wreath: true, outfit: 'chiton', cloth: WHITE, shade: '#cfc6a8', trim: '#3f6fb5', belt: '#7a5232' },
  { skin: SKIN.fair, hair: '#d9822b', style: 'long', band: '#f2c14a', outfit: 'peplos', cloth: '#c2553c', shade: '#9a3f2c', trim: '#f2c14a', belt: '#f2c14a' },
  { skin: SKIN.dark, hair: '#1c1a22', style: 'afro', outfit: 'himation', cloth: '#e0a43a', shade: '#b8832a', trim: '#7a3fa0', belt: '#7a3fa0' },
  { skin: SKIN.pale, hair: '#1c1a22', style: 'bob', band: '#c23b3b', outfit: 'chiton', cloth: '#3f6fb5', shade: '#2f5490', trim: '#f2c14a', belt: WHITE },
  { skin: SKIN.tan, hair: '#e8e8ee', style: 'short', beard: true, wreath: true, outfit: 'himation', cloth: WHITE, shade: '#cfc6a8', trim: '#7a3fa0', belt: '#7a3fa0' },
  { skin: SKIN.tan, hair: '#7a4a2a', style: 'spiky', outfit: 'chiton', cloth: WHITE, shade: '#cfc6a8', trim: '#c2553c', belt: '#7a5232' },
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

  if (v.style === 'long') { f(v.hair, 2, 4, 2, 8); f(v.hair, 12, 4, 2, 8); }

  // legs + sandals
  if (v.outfit !== 'peplos') {
    f(sk, 5, 16, 2, 3); f(sk, 9, 16, 2, 3); f(sh, 5, 18, 2, 1); f(sh, 9, 18, 2, 1);
  }
  f('#7a5232', 5, 19, 2, 1); f('#7a5232', 9, 19, 2, 1);

  // dress
  const hem = (y) => { for (let x = 4; x < 12; x++) f(x % 2 ? v.shade : v.trim, x, y); };
  if (v.outfit === 'chiton') {
    f(v.cloth, 4, 10, 8, 7); f(v.shade, 6, 13, 1, 4); f(v.shade, 9, 13, 1, 4); f(v.belt, 4, 12, 8, 1); hem(16);
  } else if (v.outfit === 'peplos') {
    f(v.cloth, 4, 10, 8, 9); f(v.shade, 6, 14, 1, 5); f(v.shade, 9, 14, 1, 5); f(v.shade, 4, 14, 8, 1); f(v.belt, 4, 12, 8, 1); hem(18);
  } else { // himation: bare chest, cloth over the left shoulder down to the right hip, short skirt
    f(sk, 4, 10, 8, 4);
    for (let y = 10; y < 14; y++) { const xr = Math.min(11, 7 + (y - 10)); f(v.cloth, 4, y, xr - 3, 1); f(v.trim, xr, y); }
    f(v.cloth, 4, 14, 8, 4); f(v.shade, 6, 14, 1, 4); f(v.shade, 9, 14, 1, 4); f(v.belt, 4, 14, 8, 1); hem(17);
    f(sk, 5, 18, 2, 1); f(sk, 9, 18, 2, 1);
  }
  f(sk, 7, 10, 2, 1); // neck

  // arms (bare)
  const left = LEFT_ARM[pose];
  for (const r of left) f(sk, ...r);
  for (const r of (pose === 'idle2' ? RIGHT_WAVE : left.map(mirror))) f(sk, ...r);
  if (pose === 'cheer' || pose === 'cheer2') { f('#f2c14a', 2, 9, 1, 1); f('#f2c14a', 13, 9, 1, 1); } // bracelets

  // head
  f(sk, 3, 4, 10, 6); c.clearRect(3, 9, 1, 1); c.clearRect(12, 9, 1, 1); f(sh, 4, 9, 8, 1);
  const h = v.hair;
  if (v.style === 'afro') { f(h, 4, 1, 8, 1); f(h, 3, 2, 10, 1); f(h, 2, 3, 12, 3); f(h, 2, 6, 2, 2); f(h, 12, 6, 2, 2); }
  else if (v.style === 'bob') { f(h, 4, 2, 8, 1); f(h, 3, 3, 10, 2); f(h, 2, 5, 2, 5); f(h, 12, 5, 2, 5); f(h, 4, 5, 8, 1); }
  else if (v.style === 'spiky') { f(h, 4, 1, 1, 1); f(h, 7, 0, 2, 2); f(h, 11, 1, 1, 1); f(h, 3, 2, 10, 3); f(h, 3, 5, 1, 2); f(h, 12, 5, 1, 2); f(h, 5, 5, 1, 1); f(h, 10, 5, 1, 1); }
  else { f(h, 4, 2, 8, 1); f(h, 3, 3, 10, 2); f(h, 3, 5, 1, 2); f(h, 12, 5, 1, 2); f(h, 4, 5, 3, 1); f(h, 9, 5, 3, 1); }
  if (v.beard) { f(h, 4, 8, 2, 2); f(h, 10, 8, 2, 2); f(h, 5, 10, 6, 1); }
  if (v.band) f(v.band, 3, 4, 10, 1);
  if (v.wreath) {
    for (let x = 3; x < 13; x++) f(x % 2 ? '#8fbf5a' : '#5f8f3e', x, 3);
    f('#5f8f3e', 3, 4); f('#5f8f3e', 12, 4); f('#f2c14a', 7, 2);
  }

  // face
  if (pose === 'cheer' || pose === 'cheer2') { f(INK, 5, 7); f(INK, 6, 6); f(INK, 9, 6); f(INK, 10, 7); }       // happy ^ ^
  else if (pose === 'gasp') { f(WHITE, 5, 6, 2, 2); f(WHITE, 9, 6, 2, 2); f(INK, 6, 7); f(INK, 9, 7); }        // wide eyes
  else { f(WHITE, 5, 6); f(INK, 6, 6, 1, 2); f(INK, 9, 6, 1, 2); f(WHITE, 10, 6); }
  if (pose === 'cheer' || pose === 'cheer2') { f('#5a1a1a', 6, 8, 4, 1); f('#5a1a1a', 7, 9, 2, 1); f('#e06a64', 7, 9); }
  else if (pose === 'gasp') f('#5a1a1a', 7, 8, 2, 2);
  else f('#b5534a', 7, 8, 2, 1);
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
