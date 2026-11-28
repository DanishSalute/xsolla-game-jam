// Attack pattern registry. A pattern never reads a mob's name: everything mob-specific comes in
// through AttackDef.params, which is how three mobs share these patterns.
// Task 9b adds swipe and lob.
import { slam } from './slam.js';
import { lunge } from './lunge.js';
import { volley } from './volley.js';

/**
 * @typedef {Object} AttackPattern
 * @property {string} kind
 * @property {(mob: any, atk: import('../../../core/types.js').AttackDef, target: any, world: any) => { shape: object }} plan
 *   Called when the tell starts. `plan.shape` is the telegraph (and, except for rays, the exact hitbox).
 * @property {(plan: any, mob: any, atk: any, target: any) => void} aim
 *   Called every step until the aim locks: track the target.
 * @property {(mob: any, atk: any, tell: number) => number} [lockTime]
 *   Seconds into the tell when the aim locks. Default: mob.def.lockAt x tell.
 * @property {(plan: any, mob: any, atk: any, t: number, tell: number, step: number, world: any) => void} [updateTelegraph]
 *   Optional per-step work during the tell (e.g. the slime's jump arc).
 * @property {(plan: any, mob: any, atk: any, world: any) => void} execute
 *   Called when the tell ends: spawn hitboxes / projectiles.
 * @property {(plan: any, mob: any, atk: any, step: number, world: any) => boolean} updateActive
 *   Called every step after execute; return true when the attack is over.
 */

export const ATTACKS = Object.freeze({ slam, lunge, volley });
