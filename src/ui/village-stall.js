// The Old Lady's leaking stall (lane C). It is the red/cream market stall already painted in the plaza art
// (assets/sprites/village-plaza-960.png, awning at x 316-347, y 203-219 in the 480x270 world). Nothing is
// redrawn: a torn hole, planks, drips and a puddle are painted over its awning, per repair stage.
// hits 0 = hole + rain, 1-2 = planks go on, 3 = patched and dry.

export const STALL_HITS = 3;
/** Where the player stands to hammer: within NEAR_R of (x, y). The "!" floats at markY. */
export const STALL = { x: 331, y: 214, nearR: 40, markY: 197, puddleY: 236 };

const rect = (ctx, x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

/** Paint the damage / repair over the stall. t = seconds, jitter = pixel offset while it is being hit. */
export function drawStallDamage(ctx, hits, t, jitter = 0) {
  const ox = jitter;
  ctx.save();
  if (hits < STALL_HITS) {
    // torn hole: dark gap with rafters and two hanging flaps
    rect(ctx, 325 + ox, 204, 13, 10, '#2e2018');
    rect(ctx, 327 + ox, 204, 1, 10, '#7a4a28');
    rect(ctx, 335 + ox, 204, 1, 10, '#7a4a28');
    rect(ctx, 324 + ox, 213, 3, 3, '#efe3c4');
    rect(ctx, 336 + ox, 212, 3, 4, '#c23b3b');
  }
  const board = (y) => {
    rect(ctx, 322 + ox, y, 19, 3, '#b07a3a');
    rect(ctx, 322 + ox, y, 19, 1, '#d09a50');
    rect(ctx, 323 + ox, y + 1, 1, 1, '#4a3020');
    rect(ctx, 339 + ox, y + 1, 1, 1, '#4a3020');
  };
  if (hits >= 1) board(205);
  if (hits >= 2) board(209);
  if (hits >= 3) { board(213); rect(ctx, 329 + ox, 204, 3, 12, '#d09a50'); rect(ctx, 330 + ox, 206, 1, 1, '#4a3020'); rect(ctx, 330 + ox, 213, 1, 1, '#4a3020'); }

  const left = STALL_HITS - hits;
  if (left > 0) {
    // puddle on the ground in front, and drips from the hole through the counter goods
    ctx.fillStyle = 'rgba(74, 134, 200, 0.55)';
    ctx.beginPath();
    ctx.ellipse(STALL.x, STALL.puddleY, 5 + left * 3, 1 + left * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ab8f0';
    for (let i = 0; i <= left; i++) {
      const phase = (t * 1.5 + i * 0.37) % 1;
      ctx.fillRect(Math.round(327 + i * 3.5), Math.round(215 + phase * 20), 1, 2);
    }
  }
  ctx.restore();
}
