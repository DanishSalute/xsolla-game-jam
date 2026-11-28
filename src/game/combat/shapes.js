// Hit shapes are plain data (see Shape in src/core/types.js), so lane B can draw the exact
// shape the resolver tests: the telegraph IS the hitbox.
import { circleOverlap, segmentCircle } from '../../core/math.js';

/** @returns {import('../../core/types.js').CircleShape} */
export const circle = (x, y, r) => ({ type: 'circle', x, y, r });

/** @returns {import('../../core/types.js').CapsuleShape} */
export const capsule = (x1, y1, x2, y2, r) => ({ type: 'capsule', x1, y1, x2, y2, r });

/** Does the shape touch a circle at (x, y) with radius r?
 *  @param {import('../../core/types.js').Shape} shape */
export function hits(shape, x, y, r) {
  if (shape.type === 'circle') return circleOverlap(shape.x, shape.y, shape.r, x, y, r);
  if (shape.type === 'capsule') return segmentCircle(shape.x1, shape.y1, shape.x2, shape.y2, x, y, shape.r + r);
  return false;
}

/** Centre of a shape, used as the knockback source. @returns {{x: number, y: number}} */
export function center(shape) {
  if (shape.type === 'circle') return { x: shape.x, y: shape.y };
  return { x: (shape.x1 + shape.x2) / 2, y: (shape.y1 + shape.y2) / 2 };
}
