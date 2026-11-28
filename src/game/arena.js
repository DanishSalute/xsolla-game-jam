// Walkable floor shape: the arena rectangle with rounded corners (a stadium, not an oval).
// Pure functions, no state. `inset` shrinks the floor by that many px (an actor's radius), so the
// actor's centre is tested; a negative inset grows it (projectiles die just outside the wall).
import { TUNING } from './tuning.js';

/** Corner centre coordinates and radius of the floor inset by `inset`. */
function shape(b, inset) {
  const x0 = b.x + inset, x1 = b.x + b.w - inset, y0 = b.y + inset, y1 = b.y + b.h - inset;
  const r = Math.max(0, TUNING.arena.corner - inset);
  return { x0, x1, y0, y1, r };
}

/** Is (x, y) on the floor? @param {{x:number,y:number,w:number,h:number}} b @param {number} [inset] */
export function inArena(b, x, y, inset = 0) {
  const s = shape(b, inset);
  if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) return false;
  const cx = x < s.x0 + s.r ? s.x0 + s.r : x > s.x1 - s.r ? s.x1 - s.r : x;
  const cy = y < s.y0 + s.r ? s.y0 + s.r : y > s.y1 - s.r ? s.y1 - s.r : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= s.r * s.r + 1e-6;
}

/** Move `actor` (x, y, radius) onto the floor: clamp to the rectangle, then pull in from a rounded corner. */
export function clampToStadium(b, actor) {
  const s = shape(b, actor.radius);
  actor.x = Math.min(s.x1, Math.max(s.x0, actor.x));
  actor.y = Math.min(s.y1, Math.max(s.y0, actor.y));
  const cx = actor.x < s.x0 + s.r ? s.x0 + s.r : actor.x > s.x1 - s.r ? s.x1 - s.r : actor.x;
  const cy = actor.y < s.y0 + s.r ? s.y0 + s.r : actor.y > s.y1 - s.r ? s.y1 - s.r : actor.y;
  const dx = actor.x - cx, dy = actor.y - cy;
  const d = Math.hypot(dx, dy);
  if (d > s.r && d > 0) { actor.x = cx + (dx / d) * s.r; actor.y = cy + (dy / d) * s.r; }
}
