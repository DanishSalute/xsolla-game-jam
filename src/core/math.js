// Small pure math helpers. No allocation: functions that return a vector write into `out`.

export const TAU = Math.PI * 2;

export const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
export const lerp = (a, b, t) => a + (b - a) * t;
/** Move `cur` toward `target` by at most `maxDelta`. */
export const approach = (cur, target, maxDelta) =>
  cur < target ? Math.min(cur + maxDelta, target) : Math.max(cur - maxDelta, target);

export const len = (x, y) => Math.hypot(x, y);
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const distSq = (ax, ay, bx, by) => (bx - ax) ** 2 + (by - ay) ** 2;
export const angle = (x, y) => Math.atan2(y, x);

/** Normalise (x, y) into `out`; zero vector stays zero. @returns {{x:number,y:number}} out */
export function norm(out, x, y) {
  const l = Math.hypot(x, y);
  if (l === 0) { out.x = 0; out.y = 0; } else { out.x = x / l; out.y = y / l; }
  return out;
}

/** Signed smallest difference a - b, in -PI..PI. */
export function angleDiff(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/** Rotate (x, y) toward angle `target` by at most `maxTurn` radians; writes unit-length result scaled by speed. */
export function turnToward(out, vx, vy, targetAngle, maxTurn) {
  const speed = Math.hypot(vx, vy);
  const a = Math.atan2(vy, vx);
  const na = a + clamp(angleDiff(targetAngle, a), -maxTurn, maxTurn);
  out.x = Math.cos(na) * speed;
  out.y = Math.sin(na) * speed;
  return out;
}

export const circleOverlap = (ax, ay, ar, bx, by, br) => distSq(ax, ay, bx, by) <= (ar + br) ** 2;

/** Squared distance from point (px, py) to segment (x1, y1)-(x2, y2). */
export function pointSegmentDistSq(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  let t = l2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / l2;
  t = clamp(t, 0, 1);
  return distSq(px, py, x1 + t * dx, y1 + t * dy);
}

/** Does a circle (cx, cy, r) touch the segment (a capsule of radius 0)? */
export const segmentCircle = (x1, y1, x2, y2, cx, cy, r) => pointSegmentDistSq(cx, cy, x1, y1, x2, y2) <= r * r;

/** Ease functions for tweens (t in 0..1). */
export const ease = Object.freeze({
  linear: (t) => t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inQuad: (t) => t * t,
  outBack: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  outElastic: (t) => (t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
});
