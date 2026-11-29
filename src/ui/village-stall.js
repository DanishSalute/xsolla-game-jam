// The Old Lady's leaking market stall (lane C): a procedural pixel sprite, no image file.
// 4 frames by how many hammer hits it has had (0 = broken awning with a hole, 3 = patched and dry).
// Drips and the puddle are drawn live by drawDrips() so they can animate and dry up.
import { addOutline } from './village-npc.js';

export const STALL_W = 48;
export const STALL_H = 44;
export const STALL_HITS = 3;

const px = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

function drawStall(g, hits) {
  // posts and counter
  px(g, 5, 14, 3, 30, '#7a4a28');
  px(g, 40, 14, 3, 30, '#7a4a28');
  px(g, 3, 31, 42, 13, '#a8742f');
  px(g, 3, 31, 42, 2, '#c9954a');
  px(g, 3, 42, 42, 2, '#7a4a28');
  for (const x of [10, 18, 26, 34]) px(g, x, 34, 1, 8, '#7a4a28'); // plank gaps
  // goods on the counter: apples, a jar, a basket
  for (const [x, col] of [[9, '#d8452f'], [13, '#d8452f'], [11, '#e8a030']]) px(g, x, 27, 4, 4, col);
  px(g, 21, 25, 5, 6, '#9fd0e0');
  px(g, 21, 24, 5, 1, '#7a4a28');
  px(g, 31, 27, 9, 4, '#c9954a');
  px(g, 32, 25, 7, 2, '#e8c870');
  // striped awning: cream / red, slanted top, scalloped hem
  for (let y = 5; y < 15; y++) {
    const inset = Math.max(0, 6 - (y - 5) * 2);
    for (let x = 1 + inset; x < 47 - inset; x++) px(g, x, y, 1, 1, (Math.floor(x / 4) % 2) ? '#efe3c4' : '#c23b3b');
  }
  for (let x = 1; x < 47; x += 4) { px(g, x, 15, 4, 1, (Math.floor(x / 4) % 2) ? '#efe3c4' : '#c23b3b'); px(g, x + 1, 16, 2, 1, (Math.floor(x / 4) % 2) ? '#efe3c4' : '#c23b3b'); }
  px(g, 1, 14, 46, 1, '#8e2a2a');
  // the hole and the patches
  const board = (x, y, w) => { px(g, x, y, w, 3, '#b07a3a'); px(g, x, y, w, 1, '#d09a50'); px(g, x + 1, y + 1, 1, 1, '#4a3020'); px(g, x + w - 2, y + 1, 1, 1, '#4a3020'); };
  if (hits < 3) {
    px(g, 17, 6, 14, 9, '#3a2a22'); // dark gap, rafters show
    px(g, 19, 5, 10, 1, '#3a2a22');
    px(g, 21, 6, 1, 9, '#7a4a28');
    px(g, 27, 6, 1, 9, '#7a4a28');
    px(g, 16, 13, 3, 3, '#efe3c4'); // torn flaps hanging
    px(g, 30, 12, 3, 4, '#c23b3b');
  }
  if (hits >= 1) board(16, 7, 16);
  if (hits >= 2) board(16, 11, 16);
  if (hits >= 3) { px(g, 16, 5, 16, 10, '#b07a3a'); board(16, 6, 16); board(16, 10, 16); px(g, 22, 5, 3, 10, '#d09a50'); px(g, 23, 6, 1, 1, '#4a3020'); px(g, 23, 12, 1, 1, '#4a3020'); }
}

/** @returns {HTMLCanvasElement[]} one sprite per repair stage (index = hits) */
export function buildStallSprites() {
  const out = [];
  for (let hits = 0; hits <= STALL_HITS; hits++) {
    const cv = document.createElement('canvas');
    cv.width = STALL_W;
    cv.height = STALL_H;
    const g = cv.getContext('2d');
    drawStall(g, hits);
    addOutline(g, STALL_W, STALL_H);
    out.push(cv);
  }
  return out;
}

/** Rain drips from the hole and a puddle below; both fade as the stall gets mended. ox/oy = sprite top-left in world px. */
export function drawDrips(ctx, ox, oy, t, hits) {
  const left = STALL_HITS - hits;
  if (left <= 0) return;
  ctx.save();
  ctx.fillStyle = 'rgba(74, 134, 200, 0.55)';
  ctx.beginPath();
  ctx.ellipse(ox + 24, oy + STALL_H + 1, 6 + left * 3, 1.5 + left, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ab8f0';
  for (let i = 0; i < left + 1; i++) {
    const phase = (t * 1.5 + i * 0.37) % 1;
    ctx.fillRect(Math.round(ox + 20 + i * 4), Math.round(oy + 15 + phase * 26), 1, 2);
  }
  ctx.restore();
}
