// Act 5 art (lane C): a dusk village cottage with a broken roof, and Nenek's portrait. Drawn in code.
// Original pixel art; no image files.

export const NENEK_MOODS = Object.freeze(['kind', 'sad', 'smile']);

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

const ell = (c, cx, cy, rx, ry, col) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); }
};

function pine(c, f, x, y, w, h) { // stacked-triangle pine, base centre (x, y)
  const tiers = 4;
  f('#3a2418', x - 2, y - 8, 5, 8);
  for (let t = 0; t < tiers; t++) {
    const top = y - h + (t * (h - 8)) / tiers, th = (h - 8) / tiers + 8, tw = w * (0.45 + (0.55 * (t + 1)) / tiers);
    for (let r = 0; r < th; r++) {
      const hw = Math.round((tw / 2) * (r / th));
      f(t % 2 ? '#2a6a34' : '#1f5a2a', x - hw, Math.round(top + r), hw * 2 + 1, 1);
      if (hw > 3) f('#3a8a44', x - hw + 1, Math.round(top + r), 2, 1);
    }
  }
}

export function drawVillage(canvas) {
  const c = canvas.getContext('2d');
  const r = rng(31);
  const f = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  // dusk sky in bands, with a dithered seam between them
  const sky = ['#241a4a', '#34245c', '#4e2c6c', '#7a3a78', '#b0486e', '#e0705a', '#f09a5a'];
  sky.forEach((col, i) => f(col, 0, i * 16, 480, 16));
  for (let i = 1; i < sky.length; i++) for (let x = 0; x < 480; x += 2) f(sky[i], x + (i % 2), i * 16 - 2, 1, 2);
  for (let i = 0; i < 40; i++) f('#f4efe0', Math.floor(r() * 480), Math.floor(r() * 60), 1, 1);
  ell(c, 410, 36, 9, 9, '#f4efe0'); ell(c, 414, 33, 8, 8, '#34245c'); // crescent moon
  // far hills and treeline
  for (let x = 0; x < 480; x++) f('#3a2a5a', x, 100 + Math.round(8 * Math.sin(x / 38) + 5 * Math.sin(x / 15)), 1, 60);
  for (let x = 0; x < 480; x += 7) { const h = 12 + Math.floor(r() * 10); f('#27324a', x, 122 - h + Math.round(4 * Math.sin(x / 20)), 5, h + 12); }
  // ground, grass patches, path to the door
  f('#3d7a3a', 0, 128, 480, 142);
  for (let i = 0; i < 160; i++) f(r() < 0.5 ? '#2f6a32' : '#4d8f44', Math.floor(r() * 480), 130 + Math.floor(r() * 140), 3 + Math.floor(r() * 5), 1);
  for (let y = 190; y < 270; y++) { const hw = 14 + (y - 190) * 0.55; f('#b88a50', Math.round(238 - hw + Math.sin(y / 9) * 6), y, Math.round(hw * 2), 1); }
  for (let i = 0; i < 40; i++) f('#d8aa6a', 190 + Math.floor(r() * 100), 192 + Math.floor(r() * 78), 2, 1);

  // cottage: stone base, plank walls, door, warm windows
  f('#5a5a68', 150, 176, 180, 20); for (let x = 150; x < 330; x += 12) f('#44444f', x, 176, 1, 20); f('#44444f', 150, 186, 180, 1);
  f('#a8683a', 156, 112, 168, 64); for (let x = 156; x < 324; x += 6) f('#7a4226', x, 112, 1, 64); f('#c0804a', 156, 112, 168, 2); f('#5a2f1a', 156, 172, 168, 4);
  f('#3a2214', 224, 146, 28, 50); f('#5a3420', 226, 148, 24, 46); f('#e0b13b', 244, 172, 3, 3); f('#2a1810', 238, 148, 1, 46);
  for (const x of [170, 284]) {
    f('#5a2f1a', x - 2, 126, 34, 34); f('#ffd27a', x, 128, 30, 30); f('#fff0b0', x + 2, 130, 12, 12); f('#b07a3a', x + 14, 128, 2, 30); f('#b07a3a', x, 142, 30, 2);
    f('#8a3a2a', x - 4, 160, 38, 4);
  }
  f('rgba(255,210,120,0.14)', 130, 120, 220, 90); // warm light spilling out

  // roof: shingle rows, eave, chimney, and the hole the old woman needs fixed
  for (let y = 56; y < 112; y++) {
    const hw = Math.round((y - 56) * 1.9);
    f((y >> 2) % 2 ? '#5a3a2a' : '#6a4632', 240 - hw, y, hw * 2 + 1, 1);
    if (y % 4 === 0) for (let x = 240 - hw + (y % 8); x < 240 + hw; x += 8) f('#3a241a', x, y, 1, 3);
  }
  f('#3a241a', 128, 110, 224, 5); f('#7a5238', 128, 109, 224, 1);
  f('#6a6a78', 290, 52, 16, 36); f('#4a4a58', 290, 52, 16, 3); for (let y = 58; y < 88; y += 8) f('#4a4a58', 290, y, 16, 1);
  for (const [x, y, rr] of [[298, 44, 4], [301, 36, 5], [306, 27, 6]]) ell(c, x, y, rr, rr, 'rgba(210,210,230,0.28)');
  for (const [x, y, w, h] of [[258, 84, 34, 14], [264, 78, 22, 8], [268, 98, 24, 8]]) f('#120e18', x, y, w, h); // missing shingles
  for (let x = 260; x < 292; x += 8) f('#8a6a4a', x, 82, 2, 22); // bare rafters
  f('#6a4632', 262, 80, 4, 2); f('#6a4632', 286, 94, 4, 2);
  // leak: drips down the wall into a bucket
  for (let y = 116; y < 184; y += 6) f('#7fc4ff', 298, y, 1, 3);
  f('#6a6a78', 288, 182, 20, 14); f('#4a4a58', 288, 182, 20, 2); f('#2a6fd8', 290, 184, 16, 3);

  // woodpile (nearly empty), stump with axe, ladder, lantern
  f('#4a2f20', 92, 190, 50, 6);
  for (const [x, y] of [[98, 184], [108, 184], [118, 184], [128, 184], [103, 176], [113, 176], [123, 176]]) { ell(c, x, y, 4, 4, '#8a5a34'); ell(c, x, y, 2, 2, '#d0a070'); }
  ell(c, 60, 196, 12, 5, '#4a2f20'); f('#6a4a30', 48, 180, 24, 16); ell(c, 60, 180, 12, 4, '#b08850'); ell(c, 60, 180, 6, 2, '#8a6a40');
  f('#5a3a28', 62, 160, 3, 24); f('#aab0c0', 54, 158, 10, 8); f('#dfe4f0', 54, 158, 10, 2); // axe stuck in the stump
  for (const x of [338, 350]) f('#8a5a34', x, 100, 3, 94);
  for (let y = 108; y < 190; y += 12) f('#b07a44', 338, y, 15, 3);
  f('#3a2418', 392, 120, 4, 76); f('#3a2418', 384, 120, 20, 3); ell(c, 394, 132, 7, 8, 'rgba(255,200,100,0.22)'); f('#ffd27a', 391, 128, 7, 9); f('#fff0b0', 393, 130, 3, 4);
  for (let x = 0; x < 140; x += 14) { f('#6a4632', x, 232, 3, 14); } f('#8a5a34', 0, 236, 140, 3); f('#8a5a34', 0, 242, 140, 2);
  pine(c, f, 32, 200, 60, 170); pine(c, f, 452, 205, 56, 160); pine(c, f, 78, 150, 34, 70); pine(c, f, 410, 150, 32, 66);
  for (let i = 0; i < 14; i++) { const x = 120 + Math.floor(r() * 260), y = 150 + Math.floor(r() * 90); f('#ffe27a', x, y, 1, 1); f('rgba(255,226,122,0.3)', x - 1, y - 1, 3, 3); }
}

// ---- Nenek (grandmother): grey hair in a bun, kind eyes, maroon shawl ----
const SKIN = ['#c98a5e', '#a56a44'];
const HAIR = ['#e6e6ee', '#b8b8c8'];

export function drawNenek(c, mood) {
  const f = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const [sk, sh] = SKIN;
  const INK = '#2a1a14';
  // shawl over a cream blouse
  f('#8a2f3a', 5, 41, 30, 11); f('#8a2f3a', 9, 38, 22, 4); f('#6a1f2a', 27, 41, 8, 11); f('#e8dcc0', 14, 40, 12, 4);
  for (let x = 8; x < 34; x += 4) f('#c05a60', x, 46, 2, 1);
  f(sk, 17, 34, 6, 6); f(sh, 17, 37, 6, 3); ell(c, 20, 40, 5, 3, sk);
  // hair: bun with a pin, side hair behind the face
  ell(c, 20, 5, 6, 5, HAIR[0]); f(HAIR[1], 16, 6, 3, 1); f('#e0b13b', 24, 3, 5, 1);
  ell(c, 20, 14, 12, 9, HAIR[0]); f(HAIR[1], 12, 10, 3, 1); f(HAIR[1], 24, 9, 3, 1);
  // face: soft and round, with ears
  f(sk, 9, 24, 2, 5); f(sk, 30, 24, 2, 5);
  ell(c, 20, 25, 10, 11, sk); f(sh, 26, 29, 4, 6);
  f(HAIR[0], 10, 14, 20, 3); f(HAIR[0], 9, 17, 3, 7); f(HAIR[0], 28, 17, 3, 7); f(HAIR[1], 14, 15, 5, 1);
  // brows, eyes
  if (mood === 'sad') { for (const [x, y] of [[12, 22], [13, 21], [14, 21], [15, 20], [27, 22], [26, 21], [25, 21], [24, 20]]) f(HAIR[1], x, y); }
  else { f(HAIR[1], 12, 21, 5); f(HAIR[1], 23, 21, 5); }
  const eye = (cx) => {
    if (mood === 'smile') { f(INK, cx - 2, 25); f(INK, cx - 1, 24, 3, 1); f(INK, cx + 2, 25); }
    else { f('#f4efe0', cx - 2, 24, 5, 2); f(INK, cx - 1, 24, 3, 2); f('#ffffff', cx, 24); f(sh, cx - 3, 26, 7, 1); if (mood === 'sad') f('#a8d8ff', cx - 1, 26); }
  };
  eye(14); eye(26);
  f(sh, 10, 25); f(sh, 30, 25); f(sh, 9, 27); f(sh, 31, 27); // crow's feet
  f(sh, 14, 18, 12); f(sh, 16, 19, 8);                         // forehead lines
  f(sh, 19, 28, 3, 1); f(sh, 20, 27); f('#d8806a', 10, 29, 3, 2); f('#d8806a', 28, 29, 3, 2); // nose, cheeks
  // mouth + smile lines
  if (mood === 'smile') { f('#7a2a2a', 16, 33, 9, 2); f('#f4efe0', 17, 33, 7, 1); f(sh, 14, 31); f(sh, 26, 31); f(sh, 14, 32); f(sh, 26, 32); }
  else if (mood === 'sad') { f('#9a4a42', 17, 34, 7); f('#9a4a42', 16, 35); f('#9a4a42', 24, 35); }
  else { f('#9a4a42', 17, 33, 7); f('#9a4a42', 16, 32); f('#9a4a42', 24, 32); f(sh, 14, 31); f(sh, 26, 31); }
}
