// Village NPC sprites + wander AI (lane C).
// Sprites are built once into 44x46 frame strips (same frame size and chibi proportions as
// assets/sprites/player-sheet.png: big head, dark outline, feet at y=42). Frame 0 = idle, 1-4 = walk.
import { walkable, moveWithSlide } from './village-walk.js';

export const NPC_FW = 44;
export const NPC_FH = 46;
const FRAMES = 5;
const OUTLINE = [42, 26, 30];

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const px = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
function ell(g, cx, cy, rx, ry, col) {
  g.fillStyle = col;
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) <= 1) g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }
}

// Shared body: legs, torso, arms, head. Returns the head centre for per-NPC extras.
function drawBase(g, f, c) {
  const bob = f === 2 || f === 4 ? -1 : 0;
  const step = f === 1 ? 2 : f === 3 ? -2 : 0;
  // legs / boots
  px(g, 17 - step, 36, 4, 6 - (step > 0 ? 1 : 0), c.boots);
  px(g, 24 + step, 36, 4, 6 - (step < 0 ? 1 : 0), c.boots);
  px(g, 17 - step, 36, 4, 2, c.pants);
  px(g, 24 + step, 36, 4, 2, c.pants);
  // back arm
  px(g, 12, 26 + bob + (f === 1 ? 1 : 0), 3, 7, c.sleeve);
  px(g, 12, 32 + bob + (f === 1 ? 1 : 0), 3, 2, c.skin);
  // torso
  px(g, 15, 25 + bob, 14, 12, c.top);
  px(g, 15, 35 + bob, 14, 2, c.topDark);
  px(g, 15, 31 + bob, 14, 2, c.belt);
  // front arm
  px(g, 29, 26 + bob + (f === 3 ? 1 : 0), 3, 7, c.sleeve);
  px(g, 29, 32 + bob + (f === 3 ? 1 : 0), 3, 2, c.skin);
  // head
  ell(g, 22, 16 + bob, 8, 8, c.skin);
  px(g, 25, 17 + bob, 1, 2, '#2a1a1e'); // eyes (facing right)
  px(g, 29, 17 + bob, 1, 2, '#2a1a1e');
  px(g, 26, 21 + bob, 2, 1, '#b86a4a'); // mouth
  return bob;
}

function drawSamad(g, f) {
  const c = { skin: '#e0b07a', boots: '#4a2c1a', pants: '#6a4a30', top: '#3f7a3a', topDark: '#2c5a2a', sleeve: '#3f7a3a', belt: '#7a4226' };
  // staff behind body
  px(g, 34, 12, 2, 30, '#7a4a28');
  px(g, 33, 10, 4, 3, '#a8742f');
  const bob = drawBase(g, f, c);
  px(g, 31, 31 + bob, 4, 3, c.skin); // hand on staff
  // side hair, brows, beard
  px(g, 14, 14 + bob, 3, 7, '#e8e4d8');
  px(g, 24, 15 + bob, 3, 1, '#e8e4d8');
  px(g, 28, 15 + bob, 3, 1, '#e8e4d8');
  ell(g, 23, 24 + bob, 6, 4, '#f0ece0');
  px(g, 26, 21 + bob, 5, 1, '#f0ece0'); // moustache
  px(g, 17, 9 + bob, 10, 2, '#e8e4d8'); // wisp of hair on top
  // songkok-style cap
  px(g, 16, 7 + bob, 12, 4, '#2a2a30');
  px(g, 16, 7 + bob, 12, 1, '#4a4a55');
}

function drawOldLady(g, f) {
  const c = { skin: '#e0b07a', boots: '#4a2c1a', pants: '#6a5a70', top: '#7a4a8a', topDark: '#5a3366', sleeve: '#7a4a8a', belt: '#d8c58a' };
  // walking stick behind
  px(g, 34, 16, 2, 26, '#7a4a28');
  px(g, 33, 14, 4, 3, '#a8742f');
  const bob = drawBase(g, f, c);
  px(g, 31, 31 + bob, 4, 3, c.skin); // hand on stick
  // grey hair, bun and shawl edge
  px(g, 14, 12 + bob, 3, 9, '#d8d4cc');
  px(g, 17, 8 + bob, 11, 3, '#d8d4cc');
  ell(g, 22, 6 + bob, 4, 3, '#e8e4dc');
  px(g, 15, 25 + bob, 14, 2, '#a878b8');
  px(g, 25, 16 + bob, 3, 1, '#b8b4ac'); // brows
  px(g, 29, 16 + bob, 3, 1, '#b8b4ac');
}

function drawGuard(g, f) {
  const c = { skin: '#e0b07a', boots: '#3a2418', pants: '#4a4a55', top: '#c23b3b', topDark: '#8e2a2a', sleeve: '#6a7080', belt: '#e0b13b' };
  // spear behind
  px(g, 34, 6, 2, 36, '#8a5a36');
  px(g, 33, 1, 4, 6, '#c0c8d8');
  px(g, 34, 0, 2, 1, '#c0c8d8');
  const bob = drawBase(g, f, c);
  px(g, 31, 31 + bob, 4, 3, c.skin); // hand on spear
  px(g, 21, 27 + bob, 2, 3, '#e0b13b'); // tabard emblem
  // iron helmet + plume
  ell(g, 19, 6 + bob, 3, 4, '#c23b3b');
  ell(g, 22, 12 + bob, 9, 6, '#8c94a4');
  px(g, 13, 15 + bob, 18, 3, '#8c94a4');
  px(g, 17, 8 + bob, 4, 2, '#c0c8d8');
  px(g, 26, 15 + bob, 2, 6, '#6a7080'); // nose guard
  px(g, 13, 17 + bob, 18, 1, '#5a6070');
  px(g, 25, 17 + bob, 1, 2, '#2a1a1e');
  px(g, 29, 17 + bob, 1, 2, '#2a1a1e');
}

export function addOutline(g, w, h) {
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const add = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!solid(x, y) && (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1))) add.push((y * w + x) * 4);
    }
  }
  for (const i of add) { d[i] = OUTLINE[0]; d[i + 1] = OUTLINE[1]; d[i + 2] = OUTLINE[2]; d[i + 3] = 255; }
  g.putImageData(img, 0, 0);
}

export function buildNpcSheets() {
  const make = (draw) => {
    const cv = canvas(NPC_FW * FRAMES, NPC_FH);
    const g = cv.getContext('2d');
    for (let f = 0; f < FRAMES; f++) {
      g.save();
      g.translate(f * NPC_FW, 0);
      draw(g, f);
      g.restore();
    }
    addOutline(g, cv.width, cv.height);
    return cv;
  };
  return { samad: make(drawSamad), guard: make(drawGuard), oldlady: make(drawOldLady) };
}

// Wander AI: idle for a while, then walk to a random nearby spot; stop and face the player when close.
export function initNpc(npc, opts) {
  Object.assign(npc, {
    homeX: npc.x, homeY: npc.y, wanderX: opts.wanderX, wanderY: opts.wanderY, speed: opts.speed ?? 16,
    state: 'idle', timer: 0.5 + Math.random() * 2, tx: npc.x, ty: npc.y, facing: -1, frame: 0, animTimer: 0,
  });
}

export function updateNpc(npc, dt, player, talking) {
  const dxp = player.x - npc.x, dyp = player.y - npc.y;
  const near = Math.hypot(dxp, dyp) < 40;
  if (talking || near) {
    npc.state = 'idle';
    npc.timer = Math.max(npc.timer, 0.6);
    npc.facing = dxp >= 0 ? 1 : -1;
  }
  if (npc.state === 'idle') {
    npc.frame = 0;
    npc.timer -= dt;
    if (npc.timer <= 0 && !talking && !near) {
      for (let i = 0; i < 8; i++) {
        const tx = npc.homeX + (Math.random() * 2 - 1) * npc.wanderX;
        const ty = npc.homeY + (Math.random() * 2 - 1) * npc.wanderY;
        if (walkable(tx, ty)) { npc.tx = tx; npc.ty = ty; npc.state = 'walk'; break; }
      }
      npc.timer = 1.5 + Math.random() * 3;
    }
    return;
  }
  const dx = npc.tx - npc.x, dy = npc.ty - npc.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1.5) { npc.state = 'idle'; npc.timer = 1.5 + Math.random() * 3.5; return; }
  const step = Math.min(dist, npc.speed * dt);
  const p = moveWithSlide(npc.x, npc.y, (dx / dist) * step, (dy / dist) * step);
  if (p.x === npc.x && p.y === npc.y) { npc.state = 'idle'; npc.timer = 0.8; return; }
  npc.x = p.x;
  npc.y = p.y;
  if (Math.abs(dx) > 0.5) npc.facing = dx > 0 ? 1 : -1;
  npc.animTimer += dt * 7;
  npc.frame = 1 + (Math.floor(npc.animTimer) % 4);
}
